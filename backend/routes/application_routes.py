from flask import Blueprint, request, jsonify, g
from datetime import date
from sqlalchemy import or_, func

from extensions import db
from models import (
    Application, ApplicationReview, Bursary, Notification, Education,
    Document, ApplicationDocument, Student, User,
)
from auth_utils import login_required, log_activity

application_bp = Blueprint("applications", __name__, url_prefix="/api")

# Canonical status map — everything funnels to these exact strings
CANONICAL_STATUS = {
    "submitted": "Submitted",
    "under review": "Under Review",
    "under_review": "Under Review",
    "additional information required": "Additional Information Required",
    "additional_information_required": "Additional Information Required",
    "approved": "Approved",
    "rejected": "Rejected",
}


def _ensure_student(user):
    from routes.student_routes import _ensure_student as ensure
    return ensure(user)


def _is_open(b: Bursary) -> bool:
    today = date.today()
    if not b.is_published:
        return False
    if b.open_date and today < b.open_date:
        return False
    if b.close_date and today > b.close_date:
        return False
    return True


def _serialize_app_with_docs(app_row):
    d = app_row.to_dict()
    d["documents"] = [
        {
            "id": ad.id,
            "doc_kind": ad.doc_kind,
            "document": {
                **ad.document.to_dict(),
                "file_url": f"/api/student/documents/{ad.document.id}/view",
            }
            if ad.document
            else None,
        }
        for ad in app_row.documents
    ]
    return d


def _student_financials(app_row):
    return {
        "annual_fees": app_row.annual_fees,
        "outstanding_balance": app_row.outstanding_balance,
        "amount_paid": app_row.amount_paid,
        "household_income": app_row.household_income,
        "dependants": app_row.dependants,
        "other_aid": app_row.other_aid,
        "motivation": app_row.motivation,
    }


# ------------------------------------------------------------------
# STUDENT
# ------------------------------------------------------------------
@application_bp.post("/applications")
@login_required(role="student")
def create_application():
    user = g.user
    student = _ensure_student(user)
    data = request.get_json(silent=True) or {}

    bursary_id = data.get("bursary_id")
    bursary = Bursary.query.get(bursary_id) if bursary_id else None
    if not bursary:
        return jsonify({"error": "Bursary not found."}), 404
    if not _is_open(bursary):
        return jsonify({"error": "This bursary is not open for applications."}), 400

    allowed_levels = bursary._json(bursary.levels)
    if allowed_levels:
        edu_levels = {e.level for e in Education.query.filter_by(student_id=student.id)}
        edu_levels.add(user.education_level)
        if not (set(allowed_levels) & edu_levels):
            return jsonify({"error": "You are not eligible for this bursary."}), 403

    if Application.query.filter_by(
        student_id=student.id, bursary_id=bursary.id
    ).first():
        return jsonify({"error": "You have already applied to this bursary."}), 409

    if not data.get("motivation"):
        return jsonify({"error": "Motivation is required."}), 400

    required = bursary._json(bursary.required_documents) or []
    provided = data.get("documents") or []
    provided_map = {}
    for entry in provided:
        kind = (entry.get("kind") or "").strip()
        doc_id = entry.get("document_id")
        if not kind or not doc_id:
            continue
        doc = Document.query.filter_by(id=doc_id, student_id=student.id).first()
        if not doc:
            return jsonify({"error": f"Document for '{kind}' not found."}), 400
        provided_map[kind.lower()] = doc

    missing = [lbl for lbl in required if lbl.lower() not in provided_map]
    if missing:
        return jsonify(
            {"error": "Missing required documents.", "missing": missing}
        ), 400

    app_row = Application(
        student_id=student.id,
        bursary_id=bursary.id,
        status="Submitted",
        annual_fees=data.get("annual_fees"),
        outstanding_balance=data.get("outstanding_balance"),
        amount_paid=data.get("amount_paid"),
        amount_requested=data.get("amount_requested"),
        household_income=data.get("household_income"),
        dependants=data.get("dependants"),
        other_aid=data.get("other_aid"),
        motivation=data.get("motivation"),
    )
    db.session.add(app_row)
    db.session.flush()

    for label in required:
        doc = provided_map.get(label.lower())
        if not doc:
            continue
        db.session.add(
            ApplicationDocument(
                application_id=app_row.id,
                document_id=doc.id,
                doc_kind=label,
            )
        )

    db.session.add(
        ApplicationReview(
            application_id=app_row.id,
            admin_id=user.id,
            previous_status=None,
            new_status="Submitted",
            reason="Application submitted.",
        )
    )
    db.session.add(
        Notification(
            user_id=user.id,
            title="Application submitted",
            message=f"Your application {app_row.ref} for {bursary.name} has been received.",
        )
    )
    log_activity(user.id, "application_submitted", {"ref": app_row.ref})
    db.session.commit()
    return jsonify({"application": _serialize_app_with_docs(app_row)}), 201


@application_bp.get("/student/applications")
@login_required(role="student")
def list_my_applications():
    student = _ensure_student(g.user)
    rows = (
        Application.query.filter_by(student_id=student.id)
        .order_by(Application.submitted_at.desc())
        .all()
    )
    return jsonify({"items": [a.to_dict() for a in rows]}), 200


@application_bp.get("/student/applications/<int:aid>")
@login_required(role="student")
def get_my_application(aid):
    student = _ensure_student(g.user)
    a = Application.query.filter_by(id=aid, student_id=student.id).first()
    if not a:
        return jsonify({"error": "Not found."}), 404
    d = _serialize_app_with_docs(a)
    d.update(_student_financials(a))
    return jsonify({"application": d}), 200


@application_bp.get("/student/applications/<int:aid>/history")
@login_required(role="student")
def get_history(aid):
    student = _ensure_student(g.user)
    a = Application.query.filter_by(id=aid, student_id=student.id).first()
    if not a:
        return jsonify({"error": "Not found."}), 404
    return jsonify({"history": [r.to_dict() for r in a.reviews]}), 200


# ------------------------------------------------------------------
# ADMIN
# ------------------------------------------------------------------
@application_bp.get("/admin/applications")
@login_required(role="admin")
def admin_list_applications():
    q = (request.args.get("q") or "").strip()
    status = (request.args.get("status") or "").strip()
    page = max(1, int(request.args.get("page", 1)))
    per_page = 20

    query = Application.query

    # Status filter — case/whitespace tolerant
    if status:
        query = query.filter(
            func.lower(func.trim(Application.status)) == status.lower()
        )

    # Free-text search across ref / student name / reg no
    if q:
        like = f"%{q.lower()}%"
        query = (
            query.join(Application.student)
            .join(Student.user)
            .filter(
                or_(
                    func.lower(Application.ref).like(like),
                    func.lower(User.full_name).like(like),
                    func.lower(Student.reg_no).like(like),
                )
            )
        )

    query = query.order_by(Application.submitted_at.desc())

    # Offset pagination (no Flask-SQLAlchemy paginate dependency)
    total = query.count()
    pages = max(1, (total + per_page - 1) // per_page)
    page = min(page, pages)
    rows = query.offset((page - 1) * per_page).limit(per_page).all()

    return (
        jsonify(
            {
                "items": [a.to_dict() for a in rows],
                "total": total,
                "page": page,
                "pages": pages,
                "per_page": per_page,
            }
        ),
        200,
    )


@application_bp.get("/admin/applications/<int:aid>")
@login_required(role="admin")
def admin_get_application(aid):
    a = Application.query.get_or_404(aid)
    d = _serialize_app_with_docs(a)
    d.update(_student_financials(a))
    return jsonify({"application": d}), 200


@application_bp.post("/admin/applications/<int:aid>/review")
@login_required(role="admin")
def admin_review_application(aid):
    app_row = Application.query.get_or_404(aid)
    data = request.get_json() or {}

    raw = (data.get("new_status") or "").strip().lower().replace("_", " ")
    new_status = CANONICAL_STATUS.get(raw)
    if not new_status:
        return jsonify({"error": "Invalid status."}), 400

    prev = app_row.status
    app_row.status = new_status
    if data.get("reason"):
        app_row.admin_feedback = data["reason"]

    db.session.add(
        ApplicationReview(
            application_id=app_row.id,
            admin_id=g.user.id,
            previous_status=prev,
            new_status=new_status,
            reason=data.get("reason"),
        )
    )
    db.session.add(
        Notification(
            user_id=app_row.student.user_id,
            title=f"Application {new_status.lower()}",
            message=(
                f"Your application {app_row.ref} has been {new_status.lower()}."
                + (f" Reason: {data.get('reason')}" if data.get("reason") else "")
            ),
        )
    )
    db.session.commit()
    return jsonify({"application": app_row.to_dict()}), 200
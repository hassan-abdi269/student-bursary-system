from flask import Blueprint, request, session, jsonify, g
from datetime import date
from sqlalchemy import func
from extensions import db
from models import (
    User, Student, Education, Document, Bursary, Application,
    ApplicationReview, Notification, Announcement, ActivityLog,
    Qualification, Skill, Achievement, # <-- Added these three
)
from validation import (
    is_valid_email, validate_password, APPLICATION_STATUSES,
)
from auth_utils import login_required, log_activity
import json

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


# --------------------------- Auth --------------------------- #
@admin_bp.post("/login")
def admin_login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400
    user = User.query.filter(db.func.lower(User.email) == email,
                             User.role == "admin").first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid credentials."}), 401
    if not user.is_active:
        return jsonify({"error": "Account is deactivated."}), 403
    session.clear()
    session.permanent = True
    session["user_id"] = user.id
    log_activity(user.id, "admin_login")
    db.session.commit()
    return jsonify({"user": user.to_public()}), 200


@admin_bp.post("/logout")
def admin_logout():
    session.clear()
    return jsonify({"ok": True}), 200


# --------------------------- Dashboard --------------------------- #
@admin_bp.get("/dashboard")
@login_required(role="admin")
def admin_dashboard():
    total_students = Student.query.count()
    completed = User.query.filter_by(role="student", profile_completed=True).count()
    incomplete = total_students - completed
    total_bursaries = Bursary.query.count()
    open_bursaries = Bursary.query.filter(
        Bursary.is_published == True,
        db.or_(Bursary.open_date == None, Bursary.open_date <= date.today()),
        db.or_(Bursary.close_date == None, Bursary.close_date >= date.today()),
    ).count()
    total_apps = Application.query.count()
    pending_apps = Application.query.filter(
        Application.status.in_(("Submitted", "Under Review",
                                "Additional Information Required"))).count()
    approved_apps = Application.query.filter_by(status="Approved").count()
    rejected_apps = Application.query.filter_by(status="Rejected").count()

    # Status chart data
    by_status = dict(db.session.query(Application.status, func.count(Application.id))
                     .group_by(Application.status).all())

    recent_students = User.query.filter_by(role="student") \
        .order_by(User.created_at.desc()).limit(5).all()
    recent_apps = Application.query.order_by(Application.submitted_at.desc()).limit(5).all()
    recent_logs = ActivityLog.query.order_by(ActivityLog.created_at.desc()).limit(10).all()

    return jsonify({
        "stats": {
            "students_total": total_students,
            "students_completed": completed,
            "students_incomplete": incomplete,
            "bursaries_total": total_bursaries,
            "bursaries_open": open_bursaries,
            "applications_total": total_apps,
            "applications_pending": pending_apps,
            "applications_approved": approved_apps,
            "applications_rejected": rejected_apps,
            "applications_by_status": by_status,
        },
        "recent_students": [u.to_public() for u in recent_students],
        "recent_applications": [a.to_dict() for a in recent_apps],
        "recent_activity": [l.to_dict() for l in recent_logs],
    }), 200


# --------------------------- Students --------------------------- #
@admin_bp.get("/students")
@login_required(role="admin")
def list_students():
    q = User.query.filter_by(role="student")
    search = (request.args.get("q") or "").strip()
    if search:
        like = f"%{search}%"
        q = q.filter(db.or_(User.full_name.ilike(like), User.email.ilike(like),
                            User.student_ref.ilike(like)))
    level = request.args.get("level")
    if level:
        q = q.filter(User.education_level == level)
    page = int(request.args.get("page", 1))
    per_page = min(int(request.args.get("per_page", 20)), 100)
    p = q.order_by(User.created_at.desc()).paginate(page=page, per_page=per_page,
                                                    error_out=False)
    return jsonify({
        "items": [u.to_public() for u in p.items],
        "total": p.total, "page": page, "pages": p.pages,
    }), 200


@admin_bp.get("/students/<int:uid>")
@login_required(role="admin")
def get_student(uid):
    user = User.query.filter_by(id=uid, role="student").first()
    if not user:
        return jsonify({"error": "Not found."}), 404
        
    student = user.student
    
    if student:
        educations = Education.query.filter_by(student_id=student.id).all()
        docs = Document.query.filter_by(student_id=student.id).all()
        apps = Application.query.filter_by(student_id=student.id).all()
        quals = Qualification.query.filter_by(student_id=student.id).all()
        skills = Skill.query.filter_by(student_id=student.id).all()
        achievements = Achievement.query.filter_by(student_id=student.id).all()
    else:
        educations = []
        docs = []
        apps = []
        quals = []
        skills = []
        achievements = []

    return jsonify({
        "user": user.to_public(),
        "student": student.to_dict() if student else None,
        "guardian": student.guardian.to_dict() if student and student.guardian else None,
        "educations": [e.to_dict() for e in educations],
        "qualifications": [q.to_dict() for q in quals],
        "skills": [s.to_dict() for s in skills],
        "achievements": [a.to_dict() for a in achievements],
        "documents": [d.to_dict() for d in docs],
        "applications": [a.to_dict() for a in apps],
    }), 200


@admin_bp.put("/students/<int:uid>/status")
@login_required(role="admin")
def toggle_student(uid):
    user = User.query.filter_by(id=uid, role="student").first()
    if not user:
        return jsonify({"error": "Not found."}), 404
    data = request.get_json(silent=True) or {}
    if "is_active" in data:
        user.is_active = bool(data["is_active"])
    log_activity(g.user.id, "student_status_toggled",
                 {"student_id": uid, "is_active": user.is_active})
    db.session.commit()
    return jsonify({"user": user.to_public()}), 200


# --------------------------- Bursaries --------------------------- #
@admin_bp.get("/bursaries")
@login_required(role="admin")
def admin_list_bursaries():
    rows = Bursary.query.order_by(Bursary.created_at.desc()).all()
    return jsonify({"items": [b.to_dict() for b in rows]}), 200


def _apply_bursary_payload(b: Bursary, data: dict):
    for k in ["name", "description", "sponsor", "eligibility"]:
        if k in data:
            setattr(b, k, data[k])
    if "levels" in data:
        b.levels = json.dumps(data["levels"])
    if "required_documents" in data:
        b.required_documents = json.dumps(data["required_documents"])
    if "max_amount" in data:
        b.max_amount = data["max_amount"]
    for k in ["open_date", "close_date"]:
        if k in data and data[k]:
            from datetime import datetime
            setattr(b, k, datetime.strptime(data[k], "%Y-%m-%d").date())
    if "is_published" in data:
        b.is_published = bool(data["is_published"])


@admin_bp.post("/bursaries")
@login_required(role="admin")
def create_bursary():
    data = request.get_json(silent=True) or {}
    if not data.get("name"):
        return jsonify({"error": "name is required."}), 400
    b = Bursary(name=data["name"], is_published=False)
    _apply_bursary_payload(b, data)
    db.session.add(b)
    log_activity(g.user.id, "bursary_created", {"name": b.name})
    db.session.commit()
    return jsonify({"bursary": b.to_dict()}), 201


@admin_bp.put("/bursaries/<int:bid>")
@login_required(role="admin")
def update_bursary(bid):
    b = Bursary.query.get(bid)
    if not b:
        return jsonify({"error": "Not found."}), 404
    _apply_bursary_payload(b, request.get_json(silent=True) or {})
    log_activity(g.user.id, "bursary_updated", {"id": bid})
    db.session.commit()
    return jsonify({"bursary": b.to_dict()}), 200


@admin_bp.delete("/bursaries/<int:bid>")
@login_required(role="admin")
def delete_bursary(bid):
    b = Bursary.query.get(bid)
    if not b:
        return jsonify({"error": "Not found."}), 404
    db.session.delete(b)
    log_activity(g.user.id, "bursary_deleted", {"id": bid})
    db.session.commit()
    return jsonify({"ok": True}), 200


# --------------------------- Applications --------------------------- #
@admin_bp.get("/applications")
@login_required(role="admin")
def admin_list_apps():
    q = Application.query
    status = request.args.get("status")
    if status:
        q = q.filter(Application.status == status)
    bursary_id = request.args.get("bursary_id")
    if bursary_id:
        q = q.filter(Application.bursary_id == bursary_id)
    search = (request.args.get("q") or "").strip()
    if search:
        like = f"%{search}%"
        q = q.join(User, Student.user_id == User.id) \
             .filter(db.or_(Application.ref.ilike(like),
                            User.full_name.ilike(like),
                            User.student_ref.ilike(like)))
    page = int(request.args.get("page", 1))
    per_page = min(int(request.args.get("per_page", 20)), 100)
    p = q.order_by(Application.submitted_at.desc()).paginate(page=page, per_page=per_page,
                                                            error_out=False)
    return jsonify({"items": [a.to_dict() for a in p.items],
                    "total": p.total, "page": page, "pages": p.pages}), 200


@admin_bp.get("/applications/<int:aid>")
@login_required(role="admin")
def admin_get_app(aid):
    a = Application.query.get(aid)
    if not a:
        return jsonify({"error": "Not found."}), 404
    d = a.to_dict()
    d.update({
        "annual_fees": a.annual_fees, "outstanding_balance": a.outstanding_balance,
        "amount_paid": a.amount_paid, "household_income": a.household_income,
        "dependants": a.dependants, "other_aid": a.other_aid, "motivation": a.motivation,
        "student": a.student.to_dict() if a.student else None,
        "reviews": [r.to_dict() for r in a.reviews],
    })
    return jsonify({"application": d}), 200


@admin_bp.put("/applications/<int:aid>/status")
@login_required(role="admin")
def update_app_status(aid):
    a = Application.query.get(aid)
    if not a:
        return jsonify({"error": "Not found."}), 404
    data = request.get_json(silent=True) or {}
    new_status = data.get("status")
    reason = data.get("reason")
    if new_status not in APPLICATION_STATUSES:
        return jsonify({"error": "Invalid status."}), 400
    prev = a.status
    a.status = new_status
    if reason is not None:
        a.admin_feedback = reason
    db.session.add(ApplicationReview(
        application_id=a.id, admin_id=g.user.id,
        previous_status=prev, new_status=new_status, reason=reason,
    ))
    db.session.add(Notification(
        user_id=a.student.user_id,
        title=f"Application {a.ref} update",
        message=f"Your application status changed from {prev} to {new_status}."
                + (f" Feedback: {reason}" if reason else ""),
    ))
    log_activity(g.user.id, "application_status_changed",
                 {"app_id": a.id, "prev": prev, "new": new_status})
    db.session.commit()
    return jsonify({"application": a.to_dict()}), 200


# --------------------------- Announcements --------------------------- #
@admin_bp.post("/announcements")
@login_required(role="admin")
def create_announcement():
    data = request.get_json(silent=True) or {}
    if not data.get("title") or not data.get("body"):
        return jsonify({"error": "title and body are required."}), 400
    ann = Announcement(title=data["title"], body=data["body"],
                       created_by=g.user.id, is_published=True)
    db.session.add(ann)
    # Notify all students
    students = User.query.filter_by(role="student", is_active=True).all()
    for s in students:
        db.session.add(Notification(
            user_id=s.id, title=f"Announcement: {ann.title}", message=ann.body))
    log_activity(g.user.id, "announcement_created", {"title": ann.title})
    db.session.commit()
    return jsonify({"announcement": ann.to_dict()}), 201


# --------------------------- Reports --------------------------- #
@admin_bp.get("/reports")
@login_required(role="admin")
def reports():
    from_date = request.args.get("from")
    to_date = request.args.get("to")

    apps_q = Application.query
    if from_date:
        apps_q = apps_q.filter(Application.submitted_at >= from_date)
    if to_date:
        apps_q = apps_q.filter(Application.submitted_at <= to_date)

    by_status = dict(db.session.query(Application.status, func.count(Application.id))
                     .group_by(Application.status).all())
    by_bursary = dict(db.session.query(Bursary.name, func.count(Application.id))
                      .join(Application, Application.bursary_id == Bursary.id)
                      .group_by(Bursary.name).all())
    total = apps_q.count()

    return jsonify({
        "filters": {"from": from_date, "to": to_date},
        "total_applications": total,
        "applications_by_status": by_status,
        "applications_by_bursary": by_bursary,
    }), 200
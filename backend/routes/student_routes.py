import os
import uuid
import cloudinary
import cloudinary.uploader
from flask import Blueprint, request, jsonify, g, current_app
from extensions import db
from models import (
    Student, Guardian, Education, Qualification, Skill, Achievement, Application,
)
from auth_utils import login_required, log_activity
from config import Config

student_bp = Blueprint("student", __name__, url_prefix="/api/student")


def _ensure_student(user) -> Student:
    if user.student:
        return user.student
    s = Student(user_id=user.id)
    db.session.add(s)
    db.session.commit()
    return s


def _profile_completion(student, educations) -> int:
    checks = []
    if student:
        checks += [
            bool(student.dob), bool(student.gender), bool(student.county),
            bool(student.sub_county), bool(student.address),
        ]
    else:
        checks += [False] * 5
    checks.append(bool(educations))
    if student and student.guardian:
        g_ = student.guardian
        checks += [
            bool(g_.guardian_name or g_.father_name or g_.mother_name),
            bool(g_.guardian_phone or g_.father_phone or g_.mother_phone),
            bool(g_.occupation),
        ]
    else:
        checks += [False] * 3
    return round(sum(1 for c in checks if c) * 100 / len(checks))


def _cloudinary_enabled() -> bool:
    return bool(
        Config.CLOUDINARY_CLOUD_NAME
        and Config.CLOUDINARY_API_KEY
        and Config.CLOUDINARY_API_SECRET
    )


@student_bp.get("/profile")
@login_required(role="student")
def get_profile():
    user = g.user
    student = _ensure_student(user)
    return jsonify({
        "user": user.to_public(),
        "student": student.to_dict(),
        "guardian": student.guardian.to_dict() if student.guardian else None,
    }), 200


@student_bp.put("/biodata")
@login_required(role="student")
def update_biodata():
    user = g.user
    student = _ensure_student(user)
    data = request.get_json(silent=True) or {}
    for key in ["dob", "gender", "id_number", "birth_cert_no", "county",
                "sub_county", "ward", "village", "address", "alt_phone"]:
        if key in data:
            setattr(student, key, data[key])
    log_activity(user.id, "biodata_updated")
    db.session.commit()
    return jsonify({"student": student.to_dict()}), 200


@student_bp.put("/guardian")
@login_required(role="student")
def update_guardian():
    user = g.user
    student = _ensure_student(user)
    guardian = student.guardian or Guardian(student_id=student.id)
    if not student.guardian:
        db.session.add(guardian)
    data = request.get_json(silent=True) or {}
    for key in ["father_name", "father_phone", "mother_name", "mother_phone",
                "guardian_name", "guardian_relationship", "guardian_phone",
                "occupation", "monthly_income", "family_members", "siblings",
                "siblings_in_school", "orphan_status"]:
        if key in data:
            setattr(guardian, key, data[key])
    log_activity(user.id, "guardian_updated")
    db.session.commit()
    return jsonify({"guardian": guardian.to_dict()}), 200


@student_bp.get("/education")
@login_required(role="student")
def list_education():
    student = _ensure_student(g.user)
    rows = Education.query.filter_by(student_id=student.id).all()
    return jsonify({"items": [r.to_dict() for r in rows]}), 200


@student_bp.post("/education")
@login_required(role="student")
def add_education():
    student = _ensure_student(g.user)
    data = request.get_json(silent=True) or {}
    if not data.get("level") or not data.get("institution"):
        return jsonify({"error": "level and institution are required."}), 400
    row = Education(
        student_id=student.id,
        level=data["level"],
        institution=data["institution"],
    )
    for k in ["location", "course", "admission_no", "start_year",
              "end_year", "status", "qualification", "grade"]:
        if k in data:
            setattr(row, k, data[k])
    db.session.add(row)
    db.session.commit()
    return jsonify({"item": row.to_dict()}), 201


@student_bp.put("/education/<int:eid>")
@login_required(role="student")
def update_education(eid):
    student = _ensure_student(g.user)
    row = Education.query.filter_by(id=eid, student_id=student.id).first()
    if not row:
        return jsonify({"error": "Not found."}), 404
    data = request.get_json(silent=True) or {}
    for k in ["level", "institution", "location", "course", "admission_no",
              "start_year", "end_year", "status", "qualification", "grade"]:
        if k in data:
            setattr(row, k, data[k])
    db.session.commit()
    return jsonify({"item": row.to_dict()}), 200


@student_bp.delete("/education/<int:eid>")
@login_required(role="student")
def delete_education(eid):
    student = _ensure_student(g.user)
    row = Education.query.filter_by(id=eid, student_id=student.id).first()
    if not row:
        return jsonify({"error": "Not found."}), 404
    db.session.delete(row)
    db.session.commit()
    return jsonify({"ok": True}), 200


@student_bp.get("/qualifications")
@login_required(role="student")
def list_quals():
    student = _ensure_student(g.user)
    rows = Qualification.query.filter_by(student_id=student.id).all()
    return jsonify({"items": [r.to_dict() for r in rows]}), 200


@student_bp.post("/qualifications")
@login_required(role="student")
def add_qual():
    student = _ensure_student(g.user)
    data = request.get_json(silent=True) or {}
    if not data.get("name"):
        return jsonify({"error": "name is required."}), 400
    row = Qualification(student_id=student.id, name=data["name"])
    for k in ["institution", "category", "year", "cert_number", "document_id"]:
        if k in data:
            setattr(row, k, data[k])
    db.session.add(row)
    db.session.commit()
    return jsonify({"item": row.to_dict()}), 201


@student_bp.delete("/qualifications/<int:qid>")
@login_required(role="student")
def del_qual(qid):
    student = _ensure_student(g.user)
    row = Qualification.query.filter_by(id=qid, student_id=student.id).first()
    if not row:
        return jsonify({"error": "Not found."}), 404
    db.session.delete(row)
    db.session.commit()
    return jsonify({"ok": True}), 200


@student_bp.get("/skills")
@login_required(role="student")
def list_skills():
    student = _ensure_student(g.user)
    rows = Skill.query.filter_by(student_id=student.id).all()
    return jsonify({"items": [r.to_dict() for r in rows]}), 200


@student_bp.post("/skills")
@login_required(role="student")
def add_skill():
    student = _ensure_student(g.user)
    data = request.get_json(silent=True) or {}
    if not data.get("name"):
        return jsonify({"error": "name is required."}), 400
    row = Skill(
        student_id=student.id,
        name=data["name"],
        category=data.get("category"),
    )
    db.session.add(row)
    db.session.commit()
    return jsonify({"item": row.to_dict()}), 201


@student_bp.delete("/skills/<int:sid>")
@login_required(role="student")
def del_skill(sid):
    student = _ensure_student(g.user)
    row = Skill.query.filter_by(id=sid, student_id=student.id).first()
    if not row:
        return jsonify({"error": "Not found."}), 404
    db.session.delete(row)
    db.session.commit()
    return jsonify({"ok": True}), 200


@student_bp.get("/achievements")
@login_required(role="student")
def list_ach():
    student = _ensure_student(g.user)
    rows = Achievement.query.filter_by(student_id=student.id).all()
    return jsonify({"items": [r.to_dict() for r in rows]}), 200


@student_bp.post("/achievements")
@login_required(role="student")
def add_ach():
    student = _ensure_student(g.user)
    data = request.get_json(silent=True) or {}
    if not data.get("title"):
        return jsonify({"error": "title is required."}), 400
    row = Achievement(student_id=student.id, title=data["title"])
    for k in ["category", "description", "organization", "when", "document_id"]:
        if k in data:
            setattr(row, k, data[k])
    db.session.add(row)
    db.session.commit()
    return jsonify({"item": row.to_dict()}), 201


@student_bp.delete("/achievements/<int:aid>")
@login_required(role="student")
def del_ach(aid):
    student = _ensure_student(g.user)
    row = Achievement.query.filter_by(id=aid, student_id=student.id).first()
    if not row:
        return jsonify({"error": "Not found."}), 404
    db.session.delete(row)
    db.session.commit()
    return jsonify({"ok": True}), 200


@student_bp.get("/dashboard")
@login_required(role="student")
def dashboard():
    user = g.user
    student = _ensure_student(user)
    educations = Education.query.filter_by(student_id=student.id).all()
    total = Application.query.filter_by(student_id=student.id).count()
    pending = Application.query.filter(
        Application.student_id == student.id,
        Application.status.in_(
            ("Submitted", "Under Review", "Additional Information Required")
        ),
    ).count()
    approved = Application.query.filter_by(
        student_id=student.id, status="Approved"
    ).count()
    latest = (
        Application.query.filter_by(student_id=student.id)
        .order_by(Application.submitted_at.desc())
        .first()
    )
    return jsonify({
        "user": user.to_public(),
        "student": student.to_dict(),
        "profile_completion": _profile_completion(student, educations),
        "stats": {
            "applications_total": total,
            "applications_pending": pending,
            "applications_approved": approved,
        },
        "latest_application": latest.to_dict() if latest else None,
    }), 200


# ------------------------------------------------------------------
# Profile photo upload (Cloudinary + local fallback)
# ------------------------------------------------------------------
@student_bp.post("/profile/photo")
@login_required(role="student")
def upload_profile_photo():
    student = _ensure_student(g.user)

    if "photo" not in request.files:
        return jsonify({"error": "No photo uploaded."}), 400

    file = request.files["photo"]
    if file.filename == "":
        return jsonify({"error": "No file selected."}), 400

    allowed = {"png", "jpg", "jpeg", "webp"}
    ext = (
        file.filename.rsplit(".", 1)[-1].lower()
        if "." in file.filename
        else ""
    )
    if ext not in allowed:
        return jsonify({"error": "Only PNG, JPG, JPEG, WEBP allowed."}), 400

    if _cloudinary_enabled():
        try:
            result = cloudinary.uploader.upload(
                file,
                folder="sbms/profiles",
                resource_type="image",
                public_id=f"student_{student.id}_{uuid.uuid4().hex[:8]}",
                transformation=[
                    {"width": 400, "height": 400, "crop": "fill"}
                ],
            )
            student.photo_url = result["secure_url"]
        except Exception as e:
            return jsonify({"error": f"Upload failed: {e}"}), 500
    else:
        filename = f"profile-{uuid.uuid4().hex}.{ext}"
        upload_dir = os.path.join(
            current_app.config["UPLOAD_FOLDER"], "profiles"
        )
        os.makedirs(upload_dir, exist_ok=True)
        file_path = os.path.join(upload_dir, filename)
        file.save(file_path)
        student.photo_url = f"profiles/{filename}"

    db.session.commit()
    return jsonify({"photo_url": student.photo_url}), 200
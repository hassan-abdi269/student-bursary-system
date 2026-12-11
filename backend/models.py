import json
import uuid
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

from extensions import db


def _ref(prefix: str) -> str:
    return f"{prefix}-{uuid.uuid4().hex[:10].upper()}"


class TimestampMixin:
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(
        db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )


class User(TimestampMixin, db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    phone = db.Column(db.String(30), nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(255), nullable=False)
    education_level = db.Column(db.String(30), nullable=False)
    student_ref = db.Column(db.String(30), unique=True, nullable=False, default=lambda: _ref("STU"))
    role = db.Column(db.String(20), nullable=False, default="student")
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    profile_completed = db.Column(db.Boolean, default=False, nullable=False)
    profile_step = db.Column(db.Integer, default=1, nullable=False)
    student = db.relationship("Student", back_populates="user", uselist=False, cascade="all, delete-orphan")
    notifications = db.relationship("Notification", back_populates="user", cascade="all, delete-orphan")

    def set_password(self, raw: str) -> None:
        self.password_hash = generate_password_hash(raw)

    def check_password(self, raw: str) -> bool:
        return check_password_hash(self.password_hash, raw)

    def to_public(self) -> dict:
        return {
            "id": self.id, "email": self.email, "phone": self.phone,
            "full_name": self.full_name, "education_level": self.education_level,
            "student_ref": self.student_ref, "role": self.role,
            "is_active": self.is_active, "profile_completed": self.profile_completed,
            "profile_step": self.profile_step, "created_at": self.created_at.isoformat(),
            "photo_url": self.student.photo_url if self.student else None,
        }


class Student(TimestampMixin, db.Model):
    __tablename__ = "students"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    photo_url = db.Column(db.String(255))
    dob = db.Column(db.String(20))
    gender = db.Column(db.String(20))
    id_number = db.Column(db.String(50))
    birth_cert_no = db.Column(db.String(50))
    county = db.Column(db.String(100))
    sub_county = db.Column(db.String(100))
    ward = db.Column(db.String(100))
    village = db.Column(db.String(100))
    address = db.Column(db.String(255))
    alt_phone = db.Column(db.String(30))
    user = db.relationship("User", back_populates="student")
    guardian = db.relationship("Guardian", back_populates="student", uselist=False, cascade="all, delete-orphan")
    documents = db.relationship("Document", back_populates="student", cascade="all, delete-orphan")

    def to_dict(self) -> dict:
        return {
            "id": self.id, "photo_url": self.photo_url, "dob": self.dob,
            "gender": self.gender, "id_number": self.id_number,
            "birth_cert_no": self.birth_cert_no, "county": self.county,
            "sub_county": self.sub_county, "ward": self.ward,
            "village": self.village, "address": self.address, "alt_phone": self.alt_phone,
        }


class Guardian(TimestampMixin, db.Model):
    __tablename__ = "guardians"
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), unique=True, nullable=False)
    father_name = db.Column(db.String(255))
    father_phone = db.Column(db.String(30))
    mother_name = db.Column(db.String(255))
    mother_phone = db.Column(db.String(30))
    guardian_name = db.Column(db.String(255))
    guardian_relationship = db.Column(db.String(100))
    guardian_phone = db.Column(db.String(30))
    occupation = db.Column(db.String(150))
    monthly_income = db.Column(db.Float)
    family_members = db.Column(db.Integer)
    siblings = db.Column(db.Integer)
    siblings_in_school = db.Column(db.Integer)
    orphan_status = db.Column(db.String(50))
    student = db.relationship("Student", back_populates="guardian")

    def to_dict(self) -> dict:
        return {
            "father_name": self.father_name, "father_phone": self.father_phone,
            "mother_name": self.mother_name, "mother_phone": self.mother_phone,
            "guardian_name": self.guardian_name, "guardian_relationship": self.guardian_relationship,
            "guardian_phone": self.guardian_phone, "occupation": self.occupation,
            "monthly_income": self.monthly_income, "family_members": self.family_members,
            "siblings": self.siblings, "siblings_in_school": self.siblings_in_school,
            "orphan_status": self.orphan_status,
        }


class Education(TimestampMixin, db.Model):
    __tablename__ = "educations"
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    level = db.Column(db.String(30), nullable=False)
    institution = db.Column(db.String(255), nullable=False)
    location = db.Column(db.String(150))
    course = db.Column(db.String(255))
    admission_no = db.Column(db.String(100))
    start_year = db.Column(db.Integer)
    end_year = db.Column(db.Integer)
    status = db.Column(db.String(30), default="Currently studying")
    qualification = db.Column(db.String(150))
    grade = db.Column(db.String(100))

    def to_dict(self) -> dict:
        return {
            "id": self.id, "level": self.level, "institution": self.institution,
            "location": self.location, "course": self.course, "admission_no": self.admission_no,
            "start_year": self.start_year, "end_year": self.end_year, "status": self.status,
            "qualification": self.qualification, "grade": self.grade,
        }


class Qualification(TimestampMixin, db.Model):
    __tablename__ = "qualifications"
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    name = db.Column(db.String(255), nullable=False)
    institution = db.Column(db.String(255))
    category = db.Column(db.String(80))
    year = db.Column(db.Integer)
    cert_number = db.Column(db.String(100))
    document_id = db.Column(db.Integer, db.ForeignKey("documents.id"))

    def to_dict(self) -> dict:
        return {
            "id": self.id, "name": self.name, "institution": self.institution,
            "category": self.category, "year": self.year, "cert_number": self.cert_number,
            "document_id": self.document_id,
        }


class Skill(TimestampMixin, db.Model):
    __tablename__ = "skills"
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    name = db.Column(db.String(150), nullable=False)
    category = db.Column(db.String(80))

    def to_dict(self) -> dict:
        return {"id": self.id, "name": self.name, "category": self.category}


class Achievement(TimestampMixin, db.Model):
    __tablename__ = "achievements"
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    title = db.Column(db.String(255), nullable=False)
    category = db.Column(db.String(80))
    description = db.Column(db.Text)
    organization = db.Column(db.String(255))
    when = db.Column(db.String(50))
    document_id = db.Column(db.Integer, db.ForeignKey("documents.id"))

    def to_dict(self) -> dict:
        return {
            "id": self.id, "title": self.title, "category": self.category,
            "description": self.description, "organization": self.organization,
            "when": self.when, "document_id": self.document_id,
        }


class Document(TimestampMixin, db.Model):
    """Student-uploaded documents: biodata profile files AND application files."""
    __tablename__ = "documents"
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    kind = db.Column(db.String(80), nullable=False)   # kcse | admission_letter | fee_structure | ...
    original_name = db.Column(db.String(255), nullable=False)
    stored_name = db.Column(db.String(255), nullable=False, unique=True)
    mime = db.Column(db.String(100))
    size = db.Column(db.Integer)

    student = db.relationship("Student", back_populates="documents")

    def to_dict(self) -> dict:
        return {
            "id": self.id, "kind": self.kind, "original_name": self.original_name,
            "mime": self.mime, "size": self.size, "created_at": self.created_at.isoformat(),
        }


class Bursary(TimestampMixin, db.Model):
    """Bursary programme metadata only. Actual files live on Document
    and are linked to applications via ApplicationDocument."""
    __tablename__ = "bursaries"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    sponsor = db.Column(db.String(255))
    eligibility = db.Column(db.Text)
    levels = db.Column(db.Text)               # JSON list of level strings
    required_documents = db.Column(db.Text)   # JSON list of doc kinds: ["kcse","admission_letter","fee_structure"]
    max_amount = db.Column(db.Float)
    open_date = db.Column(db.Date)
    close_date = db.Column(db.Date)
    is_published = db.Column(db.Boolean, default=False, nullable=False)

    def _json(self, val):
        try:
            return json.loads(val) if val else []
        except Exception:
            return []

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description,
            "sponsor": self.sponsor,
            "eligibility": self.eligibility,
            "levels": self._json(self.levels),
            "required_documents": self._json(self.required_documents),
            "max_amount": self.max_amount,
            "open_date": self.open_date.isoformat() if self.open_date else None,
            "close_date": self.close_date.isoformat() if self.close_date else None,
            "is_published": self.is_published,
        }


class Application(TimestampMixin, db.Model):
    __tablename__ = "applications"
    __table_args__ = (db.UniqueConstraint("student_id", "bursary_id", name="uq_student_bursary"),)
    id = db.Column(db.Integer, primary_key=True)
    ref = db.Column(db.String(30), unique=True, nullable=False, default=lambda: _ref("APP"))
    student_id = db.Column(db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    bursary_id = db.Column(db.Integer, db.ForeignKey("bursaries.id", ondelete="CASCADE"), nullable=False, index=True)
    status = db.Column(db.String(40), nullable=False, default="Submitted")
    annual_fees = db.Column(db.Float)
    outstanding_balance = db.Column(db.Float)
    amount_paid = db.Column(db.Float)
    amount_requested = db.Column(db.Float)
    household_income = db.Column(db.Float)
    dependants = db.Column(db.Integer)
    other_aid = db.Column(db.String(255))
    motivation = db.Column(db.Text)
    admin_feedback = db.Column(db.Text)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    student = db.relationship("Student")
    bursary = db.relationship("Bursary")
    reviews = db.relationship("ApplicationReview", back_populates="application", cascade="all, delete-orphan", order_by="ApplicationReview.created_at")
    documents = db.relationship("ApplicationDocument", back_populates="application", cascade="all, delete-orphan")

    def to_dict(self, include_documents: bool = False) -> dict:
        data = {
            "id": self.id, "ref": self.ref, "status": self.status,
            "bursary_id": self.bursary_id, "bursary_name": self.bursary.name if self.bursary else None,
            "amount_requested": self.amount_requested, "admin_feedback": self.admin_feedback,
            "submitted_at": self.submitted_at.isoformat(), "updated_at": self.updated_at.isoformat(),
        }
        if include_documents:
            data["documents"] = [d.to_dict() for d in self.documents]
        return data


class ApplicationDocument(TimestampMixin, db.Model):
    """Links a Document to an Application under a specific required kind.

    This lets the SAME Document (e.g. the student's KCSE cert already uploaded
    for biodata) be reused across many bursary applications."""
    __tablename__ = "application_documents"
    __table_args__ = (db.UniqueConstraint("application_id", "doc_kind", name="uq_app_doc_kind"),)
    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.Integer, db.ForeignKey("applications.id", ondelete="CASCADE"), nullable=False, index=True)
    document_id = db.Column(db.Integer, db.ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)
    doc_kind = db.Column(db.String(50), nullable=False)

    application = db.relationship("Application", back_populates="documents")
    document = db.relationship("Document")

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "doc_kind": self.doc_kind,
            "document": self.document.to_dict() if self.document else None,
        }


class ApplicationReview(TimestampMixin, db.Model):
    __tablename__ = "application_reviews"
    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.Integer, db.ForeignKey("applications.id", ondelete="CASCADE"), nullable=False, index=True)
    admin_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    previous_status = db.Column(db.String(40))
    new_status = db.Column(db.String(40), nullable=False)
    reason = db.Column(db.Text)
    application = db.relationship("Application", back_populates="reviews")

    def to_dict(self) -> dict:
        return {
            "id": self.id, "previous_status": self.previous_status, "new_status": self.new_status,
            "reason": self.reason, "admin_id": self.admin_id, "created_at": self.created_at.isoformat(),
        }


class Notification(TimestampMixin, db.Model):
    __tablename__ = "notifications"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, default=False, nullable=False)
    user = db.relationship("User", back_populates="notifications")

    def to_dict(self) -> dict:
        return {
            "id": self.id, "title": self.title, "message": self.message,
            "is_read": self.is_read, "created_at": self.created_at.isoformat(),
        }


class Announcement(TimestampMixin, db.Model):
    __tablename__ = "announcements"
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False)
    body = db.Column(db.Text, nullable=False)
    created_by = db.Column(db.Integer, db.ForeignKey("users.id"))
    is_published = db.Column(db.Boolean, default=True, nullable=False)

    def to_dict(self) -> dict:
        return {"id": self.id, "title": self.title, "body": self.body, "created_at": self.created_at.isoformat()}


class ActivityLog(TimestampMixin, db.Model):
    __tablename__ = "activity_logs"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    action = db.Column(db.String(255), nullable=False)
    meta = db.Column(db.Text)

    def to_dict(self) -> dict:
        return {"id": self.id, "action": self.action, "meta": self.meta, "created_at": self.created_at.isoformat()}
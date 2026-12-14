import os
import uuid
import mimetypes
from flask import Blueprint, request, jsonify, g, send_file, current_app
from werkzeug.utils import secure_filename
from extensions import db
from models import Document
from auth_utils import login_required, log_activity

document_bp = Blueprint("documents", __name__, url_prefix="/api/student/documents")

ALLOWED = {"pdf", "jpg", "jpeg", "png", "webp"}
MAGIC = {
    b"%PDF": "pdf",
    b"\xff\xd8\xff": "jpg",
    b"\x89PNG": "png",
    b"RIFF": "webp",
}


def _sniff_ok(head: bytes) -> bool:
    return any(head.startswith(sig) for sig in MAGIC)


def _ensure_student(user):
    from routes.student_routes import _ensure_student as ensure
    return ensure(user)


def _resolve_mime(doc: Document) -> str:
    """Reliable MIME for browser rendering."""
    if doc.mime and "/" in doc.mime and doc.mime != "application/octet-stream":
        return doc.mime
    guess, _ = mimetypes.guess_type(doc.original_name or "")
    if guess:
        return guess
    ext = (doc.stored_name.rsplit(".", 1)[-1] if "." in doc.stored_name else "").lower()
    return {
        "jpg": "image/jpeg",
        "jpeg": "image/jpeg",
        "png": "image/png",
        "webp": "image/webp",
        "pdf": "application/pdf",
    }.get(ext, "application/octet-stream")


@document_bp.get("")
@login_required(role="student")
def list_docs():
    student = _ensure_student(g.user)
    rows = (
        Document.query.filter_by(student_id=student.id)
        .order_by(Document.created_at.desc())
        .all()
    )
    return jsonify({"items": [d.to_dict() for d in rows]}), 200


@document_bp.post("")
@login_required(role="student")
def upload_doc():
    student = _ensure_student(g.user)
    file = request.files.get("file")
    kind = (request.form.get("kind") or "").strip()
    if not file or not kind:
        return jsonify({"error": "file and kind are required."}), 400

    filename = secure_filename(file.filename or "")
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED:
        return jsonify({"error": "Only PDF, JPG, JPEG, PNG, WEBP are allowed."}), 400

    head = file.stream.read(8)
    file.stream.seek(0)
    if not _sniff_ok(head):
        return jsonify({"error": "File content does not match its extension."}), 400

    stored = f"{uuid.uuid4().hex}.{ext}"
    dest = os.path.join(current_app.config["UPLOAD_FOLDER"], stored)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    file.save(dest)

    size = os.path.getsize(dest)
    if size > 5 * 1024 * 1024:
        os.remove(dest)
        return jsonify({"error": "File exceeds 5 MB."}), 413

    mime = (file.mimetype or "").strip()
    if not mime or mime == "application/octet-stream":
        mime, _ = mimetypes.guess_type(filename)
    if not mime:
        mime = {
            "jpg": "image/jpeg",
            "jpeg": "image/jpeg",
            "png": "image/png",
            "webp": "image/webp",
            "pdf": "application/pdf",
        }.get(ext, "application/octet-stream")

    doc = Document(
        student_id=student.id,
        kind=kind,
        original_name=filename,
        stored_name=stored,
        mime=mime,
        size=size,
    )
    db.session.add(doc)
    log_activity(g.user.id, "document_uploaded", {"kind": kind})
    db.session.commit()
    return jsonify({"document": doc.to_dict()}), 201


@document_bp.get("/<int:did>/download")
@login_required(role="student")
def download_doc(did):
    student = _ensure_student(g.user)
    doc = Document.query.filter_by(id=did, student_id=student.id).first()
    if not doc:
        return jsonify({"error": "Not found."}), 404

    path = os.path.join(current_app.config["UPLOAD_FOLDER"], doc.stored_name)
    if not os.path.exists(path):
        return jsonify({"error": "File missing on server."}), 410

    return send_file(
        path,
        mimetype=_resolve_mime(doc),
        as_attachment=False,
        download_name=doc.original_name,
    )


@document_bp.delete("/<int:did>")
@login_required(role="student")
def delete_doc(did):
    student = _ensure_student(g.user)
    doc = Document.query.filter_by(id=did, student_id=student.id).first()
    if not doc:
        return jsonify({"error": "Not found."}), 404
    path = os.path.join(current_app.config["UPLOAD_FOLDER"], doc.stored_name)
    if os.path.exists(path):
        os.remove(path)
    db.session.delete(doc)
    db.session.commit()
    return jsonify({"ok": True}), 200


@document_bp.get("/<int:did>/view")
@login_required(role="admin")
def view_doc_admin(did):
    doc = Document.query.get_or_404(did)
    path = os.path.join(current_app.config["UPLOAD_FOLDER"], doc.stored_name)
    if not os.path.exists(path):
        return jsonify({"error": "File missing on server."}), 410
    return send_file(path, mimetype=_resolve_mime(doc), as_attachment=False)
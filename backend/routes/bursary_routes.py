import json
from datetime import date, datetime
from flask import Blueprint, jsonify, request
from extensions import db
from models import Bursary
from auth_utils import login_required

bursary_bp = Blueprint("bursaries", __name__, url_prefix="/api/bursaries")


def _parse_date(s):
    if not s:
        return None
    return datetime.strptime(s, "%Y-%m-%d").date()


def _status(b):
    today = date.today()
    if not b.is_published:
        return "unpublished"
    if b.open_date and today < b.open_date:
        return "upcoming"
    if b.close_date and today > b.close_date:
        return "closed"
    return "open"


# ------------------------------------------------------------------
# STUDENT
# ------------------------------------------------------------------
@bursary_bp.get("")
@login_required(role="student")
def list_bursaries():
    q = Bursary.query.filter_by(is_published=True)
    search = (request.args.get("q") or "").strip()
    if search:
        like = f"%{search}%"
        q = q.filter(db.or_(Bursary.name.ilike(like),
                            Bursary.sponsor.ilike(like),
                            Bursary.description.ilike(like)))
    level = request.args.get("level")
    status = request.args.get("status")

    items = []
    for b in q.order_by(Bursary.close_date.asc().nullslast()).all():
        if level and level not in b._json(b.levels):
            continue
        s = _status(b)
        if status and status != s:
            continue
        d = b.to_dict()
        d["status"] = s
        items.append(d)
    return jsonify({"items": items}), 200


@bursary_bp.get("/<int:bid>")
@login_required(role="student")
def get_bursary(bid):
    b = Bursary.query.filter_by(id=bid, is_published=True).first()
    if not b:
        return jsonify({"error": "Not found."}), 404
    d = b.to_dict()
    d["status"] = _status(b)
    return jsonify({"bursary": d}), 200


# ------------------------------------------------------------------
# ADMIN — JSON metadata only (no file uploads)
# ------------------------------------------------------------------
@bursary_bp.get("/admin")
@login_required(role="admin")
def admin_list():
    items = Bursary.query.order_by(Bursary.id.desc()).all()
    return jsonify({"items": [b.to_dict() for b in items]}), 200


@bursary_bp.get("/admin/<int:bid>")
@login_required(role="admin")
def admin_get(bid):
    b = Bursary.query.get_or_404(bid)
    return jsonify({"bursary": b.to_dict()}), 200


@bursary_bp.post("/admin")
@login_required(role="admin")
def admin_create():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Name is required."}), 400

    b = Bursary()
    b.name = name
    b.description = data.get("description")
    b.sponsor = data.get("sponsor")
    b.eligibility = data.get("eligibility")
    b.levels = json.dumps(data.get("levels", []))
    b.required_documents = json.dumps(data.get("required_documents", []))
    b.max_amount = data.get("max_amount") or None
    b.open_date = _parse_date(data.get("open_date"))
    b.close_date = _parse_date(data.get("close_date"))
    b.is_published = bool(data.get("is_published", False))

    db.session.add(b)
    db.session.commit()
    return jsonify({"bursary": b.to_dict()}), 201


@bursary_bp.put("/admin/<int:bid>")
@login_required(role="admin")
def admin_update(bid):
    b = Bursary.query.get_or_404(bid)
    data = request.get_json() or {}

    if "name" in data:
        b.name = (data["name"] or "").strip()
    if "description" in data:
        b.description = data["description"]
    if "sponsor" in data:
        b.sponsor = data["sponsor"]
    if "eligibility" in data:
        b.eligibility = data["eligibility"]
    if "levels" in data:
        b.levels = json.dumps(data["levels"])
    if "required_documents" in data:
        b.required_documents = json.dumps(data["required_documents"])
    if "max_amount" in data:
        b.max_amount = data["max_amount"] or None
    if "open_date" in data:
        b.open_date = _parse_date(data["open_date"])
    if "close_date" in data:
        b.close_date = _parse_date(data["close_date"])
    if "is_published" in data:
        b.is_published = bool(data["is_published"])

    db.session.commit()
    return jsonify({"bursary": b.to_dict()}), 200


@bursary_bp.delete("/admin/<int:bid>")
@login_required(role="admin")
def admin_delete(bid):
    b = Bursary.query.get_or_404(bid)
    db.session.delete(b)
    db.session.commit()
    return jsonify({"ok": True}), 200
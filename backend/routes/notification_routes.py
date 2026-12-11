from flask import Blueprint, jsonify, g
from extensions import db
from models import Notification, Announcement
from auth_utils import login_required

notification_bp = Blueprint("notifications", __name__, url_prefix="/api/student")


@notification_bp.get("/notifications")
@login_required(role="student")
def list_notifications():
    rows = Notification.query.filter_by(user_id=g.user.id) \
                             .order_by(Notification.created_at.desc()).all()
    unread = sum(1 for r in rows if not r.is_read)
    return jsonify({"items": [r.to_dict() for r in rows], "unread": unread}), 200


@notification_bp.put("/notifications/<int:nid>/read")
@login_required(role="student")
def mark_read(nid):
    n = Notification.query.filter_by(id=nid, user_id=g.user.id).first()
    if not n:
        return jsonify({"error": "Not found."}), 404
    n.is_read = True
    db.session.commit()
    return jsonify({"ok": True}), 200


@notification_bp.get("/announcements")
@login_required(role="student")
def list_announcements():
    rows = Announcement.query.filter_by(is_published=True) \
                             .order_by(Announcement.created_at.desc()).all()
    return jsonify({"items": [a.to_dict() for a in rows]}), 200
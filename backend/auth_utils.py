from functools import wraps
from flask import session, jsonify, g
from models import User


def current_user():
    uid = session.get("user_id")
    if not uid:
        return None
    return User.query.get(uid)


def login_required(*, role=None):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            user = current_user()
            if not user or not user.is_active:
                return jsonify({"error": "Authentication required"}), 401
            if role and user.role != role:
                return jsonify({"error": "Forbidden"}), 403
            g.user = user
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def log_activity(user_id, action, meta=None):
    import json
    from extensions import db
    from models import ActivityLog
    db.session.add(ActivityLog(user_id=user_id, action=action, meta=json.dumps(meta) if meta else None))
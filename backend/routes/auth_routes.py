from datetime import datetime, timedelta
import secrets
from flask import Blueprint, request, session, jsonify, g, current_app
from extensions import db
from models import User, Notification
from validation import is_valid_email, is_valid_phone, validate_password, EDUCATION_LEVELS
from auth_utils import login_required, log_activity

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


# --------------------------------------------------------------------------- #
# Registration / login / logout / me
# --------------------------------------------------------------------------- #
@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    required = ["full_name", "email", "phone", "password", "confirm_password", "education_level"]
    missing = [k for k in required if not str(data.get(k, "")).strip()]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    if not is_valid_email(data["email"]):
        return jsonify({"error": "Invalid email address."}), 400
    if not is_valid_phone(data["phone"]):
        return jsonify({"error": "Invalid phone number."}), 400
    if data["password"] != data["confirm_password"]:
        return jsonify({"error": "Passwords do not match."}), 400
    pw_errors = validate_password(data["password"])
    if pw_errors:
        return jsonify({"error": " ".join(pw_errors)}), 400
    if data["education_level"] not in EDUCATION_LEVELS:
        return jsonify({"error": "Invalid education level."}), 400

    email = data["email"].strip().lower()
    if User.query.filter(db.func.lower(User.email) == email).first():
        return jsonify({"error": "Email already registered."}), 409

    user = User(email=email, phone=data["phone"].strip(), full_name=data["full_name"].strip(),
                education_level=data["education_level"], role="student")
    user.set_password(data["password"])
    db.session.add(user)
    db.session.flush()
    db.session.add(Notification(user_id=user.id, title="Welcome to SBMS",
                                message="Your account has been created. Complete your profile to be eligible for bursary applications."))
    log_activity(user.id, "account_created")
    db.session.commit()

    session.clear()
    session.permanent = True
    session["user_id"] = user.id
    return jsonify({"user": user.to_public()}), 201


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    if not email or not password:
        return jsonify({"error": "Email and password are required."}), 400
    user = User.query.filter(db.func.lower(User.email) == email, User.role == "student").first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid credentials."}), 401
    if not user.is_active:
        return jsonify({"error": "Account is deactivated."}), 403
    session.clear()
    session.permanent = True
    session["user_id"] = user.id
    log_activity(user.id, "login")
    db.session.commit()
    return jsonify({"user": user.to_public()}), 200


@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"ok": True}), 200


@auth_bp.get("/me")
@login_required()
def me():
    return jsonify({"user": g.user.to_public()}), 200


# --------------------------------------------------------------------------- #
# Change password (authenticated user, knows current password)
# --------------------------------------------------------------------------- #
@auth_bp.post("/change-password")
@login_required()
def change_password():
    data = request.get_json(silent=True) or {}
    current = data.get("current_password") or ""
    new = data.get("new_password") or ""
    confirm = data.get("confirm_password") or ""

    if not g.user.check_password(current):
        return jsonify({"error": "Current password is incorrect."}), 400
    if new != confirm:
        return jsonify({"error": "Passwords do not match."}), 400
    pw_errors = validate_password(new)
    if pw_errors:
        return jsonify({"error": " ".join(pw_errors)}), 400

    g.user.set_password(new)
    log_activity(g.user.id, "password_changed")
    db.session.commit()
    return jsonify({"ok": True}), 200


# --------------------------------------------------------------------------- #
# Forgot / Reset password
# --------------------------------------------------------------------------- #
def _reset_store() -> dict:
    """
    In-memory store for reset tokens (dev only).
    Replace with a PasswordReset DB model in production.
    """
    if not hasattr(current_app, "_reset_tokens"):
        current_app._reset_tokens = {}
    return current_app._reset_tokens


@auth_bp.post("/forgot-password")
def forgot_password():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()

    # Always return 200 to prevent account enumeration
    if email:
        user = User.query.filter(db.func.lower(User.email) == email,
                                 User.role == "student").first()
        if user and user.is_active:
            token = secrets.token_urlsafe(32)
            _reset_store()[token] = {
                "user_id": user.id,
                "expires_at": datetime.utcnow() + timedelta(minutes=30),
            }
            # DEV ONLY: print reset link to backend console.
            # In production, send via email using the same token.
            print(f"[RESET LINK] http://localhost:5173/reset-password?token={token}")
    return jsonify({"ok": True}), 200


@auth_bp.post("/reset-password")
def reset_password():
    data = request.get_json(silent=True) or {}
    token = data.get("token") or ""
    password = data.get("password") or ""
    confirm = data.get("confirm_password") or ""

    if password != confirm:
        return jsonify({"error": "Passwords do not match."}), 400
    pw_errors = validate_password(password)
    if pw_errors:
        return jsonify({"error": " ".join(pw_errors)}), 400

    store = _reset_store()
    entry = store.get(token)
    if not entry:
        return jsonify({"error": "Invalid or expired token."}), 400
    if entry["expires_at"] < datetime.utcnow():
        store.pop(token, None)
        return jsonify({"error": "Token has expired."}), 400

    user = User.query.get(entry["user_id"])
    if not user or not user.is_active:
        return jsonify({"error": "Account not found or inactive."}), 404

    user.set_password(password)
    log_activity(user.id, "password_reset")
    db.session.commit()
    store.pop(token, None)
    return jsonify({"ok": True}), 200
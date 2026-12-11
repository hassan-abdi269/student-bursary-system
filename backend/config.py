import os
from datetime import timedelta
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent


def _as_bool(val: str, default: bool = False) -> bool:
    if val is None:
        return default
    return str(val).strip().lower() in {"1", "true", "yes", "on"}


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-insecure-change-me")

    # In prod you'll point this at Postgres (Render) via DATABASE_URL.
    # Fallback to SQLite for local dev.
    _db_url = os.environ.get("DATABASE_URL")
    if _db_url and _db_url.startswith("postgres://"):
        # Render/Heroku still hand out `postgres://`, SQLAlchemy 2.x wants `postgresql://`
        _db_url = _db_url.replace("postgres://", "postgresql://", 1)
    SQLALCHEMY_DATABASE_URI = _db_url or f"sqlite:///{BASE_DIR / 'database.db'}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # ───────────── Cookies ─────────────
    # Dev (same-origin):     SAMESITE=Lax,     SECURE=false
    # Prod (cross-origin):   SAMESITE=None,    SECURE=true   ← required
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = os.environ.get("SESSION_COOKIE_SAMESITE", "Lax")
    SESSION_COOKIE_SECURE = _as_bool(os.environ.get("SESSION_COOKIE_SECURE"), False)
    PERMANENT_SESSION_LIFETIME = timedelta(days=7)

    # ───────────── CORS ─────────────
    # Comma-separated list. Example for Render:
    #   CORS_ORIGINS=https://sbms-frontend.onrender.com
    # Never leave this as "*" in prod — cookies will break.
    CORS_ORIGINS = [
        o.strip()
        for o in os.environ.get("CORS_ORIGINS", "http://localhost:5173").split(",")
        if o.strip()
    ]

    # ───────────── Uploads ─────────────
    # On Render, mount a disk at /var/data and set UPLOAD_FOLDER=/var/data/uploads
    UPLOAD_FOLDER = Path(os.environ.get("UPLOAD_FOLDER", str(BASE_DIR / "uploads")))
    MAX_CONTENT_LENGTH = 8 * 1024 * 1024
    ALLOWED_EXTENSIONS = {"pdf", "jpg", "jpeg", "png", "webp"}

    JSON_SORT_KEYS = False
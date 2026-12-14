from flask import Flask, jsonify, send_from_directory
import os
import cloudinary
from flask_migrate import Migrate
from config import Config
from extensions import db, cors
from routes.auth_routes import auth_bp
from routes.student_routes import student_bp
from routes.bursary_routes import bursary_bp
from routes.application_routes import application_bp
from routes.notification_routes import notification_bp
from routes.document_routes import document_bp
from routes.admin_routes import admin_bp

migrate = Migrate()


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Local upload folder (fallback when Cloudinary is disabled)
    try:
        Config.UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
    except PermissionError:
        print("⚠️ Warning: Could not create UPLOAD_FOLDER.")

    # ─── Cloudinary ───
    if (
        Config.CLOUDINARY_CLOUD_NAME
        and Config.CLOUDINARY_API_KEY
        and Config.CLOUDINARY_API_SECRET
    ):
        cloudinary.config(
            cloud_name=Config.CLOUDINARY_CLOUD_NAME,
            api_key=Config.CLOUDINARY_API_KEY,
            api_secret=Config.CLOUDINARY_API_SECRET,
            secure=True,
        )
        print("✅ Cloudinary configured")
    else:
        print("⚠️ Cloudinary not configured — uploads will use local disk")

    db.init_app(app)
    Migrate(app, db)

    # ─── CORS ───
    raw_origins = app.config.get("CORS_ORIGINS", "*")
    if isinstance(raw_origins, str):
        origins = [o.strip() for o in raw_origins.split(",") if o.strip()]
    else:
        origins = list(raw_origins)

    print("== CORS startup ==")
    print("origins:", origins)

    cors.init_app(
        app,
        resources={r"/*": {"origins": origins}},
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        expose_headers=["Set-Cookie"],
    )

    # ─── Blueprints ───
    app.register_blueprint(auth_bp)
    app.register_blueprint(student_bp)
    app.register_blueprint(bursary_bp)
    app.register_blueprint(application_bp)
    app.register_blueprint(notification_bp)
    app.register_blueprint(document_bp)
    app.register_blueprint(admin_bp)

    # ─── Health ───
    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"}), 200

    # ─── Local uploads fallback ───
    @app.get("/uploads/<path:filename>")
    def serve_uploads(filename):
        return send_from_directory(str(app.config["UPLOAD_FOLDER"]), filename)

    # ─── Error handlers ───
    @app.errorhandler(413)
    def too_large(_):
        return jsonify({"error": "File too large (max 5 MB)."}), 413

    @app.errorhandler(404)
    def not_found(_):
        return jsonify({"error": "Not found."}), 404

    @app.errorhandler(500)
    def server_error(_):
        return jsonify({"error": "Internal server error."}), 500

    # ─── DB + admin seed ───
    with app.app_context():
        import models  # noqa
        try:
            db.create_all()
            print("✅ Database tables verified/created.")

            admin_email = os.getenv("ADMIN_EMAIL", "admin@sbms.local")
            admin_password = os.getenv("ADMIN_PASSWORD", "ChangeMe!2026")
            admin_name = os.getenv("ADMIN_FULL_NAME", "System Administrator")

            if admin_email and admin_password:
                from models import User
                admin_user = User.query.filter_by(email=admin_email).first()
                if not admin_user:
                    print(f"👤 Creating admin account: {admin_email}")
                    admin_user = User(
                        email=admin_email,
                        full_name=admin_name,
                        role="admin",
                        education_level="N/A",
                        phone="0000000000",
                    )
                    admin_user.set_password(admin_password)
                    db.session.add(admin_user)
                    db.session.commit()
                    print("✅ Admin account created successfully!")
                else:
                    print("✅ Admin account already exists.")
        except Exception as e:
            print("❌ DATABASE CONNECTION ERROR:", str(e))

    return app


app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    host = os.getenv("HOST", "127.0.0.1")
    app.run(host=host, port=port, debug=True)
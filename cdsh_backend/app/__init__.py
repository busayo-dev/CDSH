import os
from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt
from dotenv import load_dotenv
from sqlalchemy import inspect, text

load_dotenv()

db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()
bcrypt = Bcrypt()





def create_app():
    app = Flask(__name__)
    
    # Configuration
    # PostgreSQL DB connection
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL')
    # PostgreSQL specific engine options can be added here if needed
    app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
        'pool_pre_ping': True,
    }
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')
    app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY')
    
    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    bcrypt.init_app(app)
    app.url_map.strict_slashes = False

    
    # CORS Configuration - Production Grade
    # Handles preflight (OPTIONS) and specific headers
    CORS(app, resources={r"/api/*": {"origins": "*"}}, 
         supports_credentials=True,
         methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
         allow_headers=["Content-Type", "Authorization", "X-Requested-With"])

    # Register Blueprints
    from app.api.public.auth import auth_bp
    from app.api.admin.users import admin_users_bp
    from app.api.admin.opportunities import admin_opp_bp
    from app.api.admin.events import admin_events_bp
    from app.api.admin.applications import admin_apps_bp
    from app.api.admin.event_applications import admin_event_apps_bp
    from app.api.admin.achievements import admin_achievements_bp
    from app.api.admin.notifications import admin_notifications_bp
    from app.api.admin.dashboard import admin_dashboard_bp
    from app.api.public.opportunities import public_opp_bp
    from app.api.public.events import public_events_bp
    from app.api.student.profile import student_profile_bp
    from app.api.student.applications import student_apps_bp
    from app.api.student.events import student_events_bp
    from app.api.student.dashboard import student_dashboard_bp
    from app.api.student.achievements import student_achievements_bp
    from app.api.student.notifications import student_notifications_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(student_profile_bp, url_prefix='/api/student/profile')
    app.register_blueprint(student_apps_bp, url_prefix='/api/student/applications')
    app.register_blueprint(student_events_bp, url_prefix='/api/student/events')
    app.register_blueprint(student_dashboard_bp, url_prefix='/api/student/dashboard')
    app.register_blueprint(student_achievements_bp, url_prefix='/api/student/achievements')
    app.register_blueprint(student_notifications_bp, url_prefix='/api/student/notifications')
    app.register_blueprint(admin_users_bp, url_prefix='/api/admin/users')
    app.register_blueprint(admin_opp_bp, url_prefix='/api/admin/opportunities')
    app.register_blueprint(admin_events_bp, url_prefix='/api/admin/events')
    app.register_blueprint(admin_apps_bp, url_prefix='/api/admin/applications')
    app.register_blueprint(admin_event_apps_bp, url_prefix='/api/admin/event-applications')
    app.register_blueprint(admin_achievements_bp, url_prefix='/api/admin/achievements')
    app.register_blueprint(admin_notifications_bp, url_prefix='/api/admin/notifications')
    app.register_blueprint(admin_dashboard_bp, url_prefix='/api/admin/dashboard')
    app.register_blueprint(public_opp_bp, url_prefix='/api/public/opportunities')
    app.register_blueprint(public_events_bp, url_prefix='/api/public/events')
    
    @app.route('/health')
    def health_check():
        return {"status": "healthy"}, 200

    # Global Error Handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"msg": "Resource not found"}), 404

    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({"msg": "Bad request"}), 400

    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        app.logger.error(f"Server Error: {error}")
        return jsonify({"msg": "Internal server error"}), 500

    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({"msg": "Unauthorized"}), 401

    @app.errorhandler(403)
    def forbidden(error):
        return jsonify({"msg": "Forbidden"}), 403

    return app

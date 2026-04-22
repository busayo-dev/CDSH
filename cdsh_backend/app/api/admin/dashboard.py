from flask import Blueprint, jsonify
from app.models.models import User, Opportunity, Application, Event, EventRegistration
from app import db
from app.utils.auth import admin_required
from flask_jwt_extended import jwt_required
from sqlalchemy import func

admin_dashboard_bp = Blueprint('admin_dashboard', __name__)

@admin_dashboard_bp.route('/stats', methods=['GET'])
@jwt_required()
@admin_required()
def get_dashboard_stats():
    # Basic counts
    total_users = User.query.count()
    total_students = User.query.filter_by(role='student').count()
    total_opportunities = Opportunity.query.count()
    total_events = Event.query.count()
    total_applications = Application.query.count()
    
    # Application status breakdown
    app_status_counts = db.session.query(
        Application.status, func.count(Application.id)
    ).group_by(Application.status).all()
    
    app_stats = {status: count for status, count in app_status_counts}
    
    # Opportunity type breakdown
    opp_type_counts = db.session.query(
        Opportunity.type, func.count(Opportunity.id)
    ).group_by(Opportunity.type).all()
    
    opp_stats = {type_: count for type_, count in opp_type_counts}
    
    # Event participation
    total_registrations = EventRegistration.query.count()
    total_attendance = EventRegistration.query.filter_by(attended=1).count()
    
    # Sustainability metrics
    sustainability_opps = Opportunity.query.filter_by(type='sustainability').all()
    sustainability_opp_ids = [o.id for o in sustainability_opps]
    sustainability_apps = Application.query.filter(Application.opportunity_id.in_(sustainability_opp_ids)).count()
    
    return jsonify({
        "overview": {
            "total_users": total_users,
            "total_students": total_students,
            "total_opportunities": total_opportunities,
            "total_events": total_events,
            "total_applications": total_applications
        },
        "applications": app_stats,
        "opportunities": opp_stats,
        "events": {
            "total_registrations": total_registrations,
            "total_attendance": total_attendance,
            "attendance_rate": (total_attendance / total_registrations * 100) if total_registrations > 0 else 0
        },
        "sustainability": {
            "total_opportunities": len(sustainability_opps),
            "total_applications": sustainability_apps
        }
    }), 200

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.models import Application, EventRegistration, UserAchievement, Opportunity, Profile
from app import db
from sqlalchemy import func

student_dashboard_bp = Blueprint("student_dashboard", __name__)

@student_dashboard_bp.route("/stats", methods=["GET"])
@jwt_required()
def get_student_stats():
    user_id = get_jwt_identity()
    
    # Fetch profile completion score
    profile = Profile.query.filter_by(user_id=user_id).first()
    profile_completion_score = profile.profile_completion_score if profile else 0

    # Application stats
    total_apps = Application.query.filter_by(user_id=user_id).count()
    app_status_counts = db.session.query(
        Application.status, func.count(Application.id)
    ).filter(Application.user_id == user_id).group_by(Application.status).all()
    
    app_stats = {status: count for status, count in app_status_counts}
    
    # Event stats
    total_events = EventRegistration.query.filter_by(user_id=user_id).count()
    attended_events = EventRegistration.query.filter_by(user_id=user_id, attended=1).count()
    
    # Achievement stats
    total_achievements = UserAchievement.query.filter_by(user_id=user_id).count()
    
    # Sustainability metrics
    sustainability_apps = db.session.query(func.count(Application.id))\
        .join(Opportunity)\
        .filter(Application.user_id == user_id)\
        .filter(Opportunity.type == "sustainability")\
        .scalar()
        
    return jsonify({
        "overview": {
            "total_applications": total_apps,
            "total_events": total_events,
            "attended_events": attended_events,
            "total_achievements": total_achievements,
            "profile_completion": profile_completion_score # Add profile completion here
        },
        "applications": app_stats,
        "sustainability": {
            "activities_count": sustainability_apps,
            "contribution_summary": f"Participated in {sustainability_apps} sustainability-related activities."
        }
    }), 200

@student_dashboard_bp.route("/recent-activity", methods=["GET"])
@jwt_required()
def get_recent_activity():
    user_id = get_jwt_identity()
    
    # Get recent applications
    recent_apps = Application.query.filter_by(user_id=user_id)\
        .order_by(Application.applied_at.desc())\
        .limit(5).all()
        
    # Get recent achievements
    recent_achievements = UserAchievement.query.filter_by(user_id=user_id)\
        .order_by(UserAchievement.earned_at.desc())\
        .limit(5).all()
        
    return jsonify({
        "recent_applications": [{
            "id": a.id,
            "opportunity_title": a.opportunity.title,
            "status": a.status,
            "date": a.applied_at.isoformat()
        } for a in recent_apps],
        "recent_achievements": [{
            "id": ua.id,
            "achievement_name": ua.achievement.name,
            "date": ua.earned_at.isoformat()
        } for ua in recent_achievements]
    }), 200

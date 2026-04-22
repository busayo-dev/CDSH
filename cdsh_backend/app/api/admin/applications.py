from flask import Blueprint, request, jsonify
from app.models.models import Application, Notification
from app import db
from app.utils.auth import admin_required
from flask_jwt_extended import jwt_required

admin_apps_bp = Blueprint('admin_apps', __name__)

@admin_apps_bp.route('/', methods=['GET'])
@jwt_required()
@admin_required()
def get_all_applications():
    apps = Application.query.all()
    return jsonify([{
        "id": a.id,
        "user_id": a.user_id,
        "user_name": a.student.profile.full_name if a.student.profile else "User",
        "opportunity_id": a.opportunity_id,
        "opportunity_title": a.opportunity.title,
        "status": a.status,
        "applied_at": a.applied_at.isoformat()
    } for a in apps]), 200

@admin_apps_bp.route('/<int:app_id>/status', methods=['PUT'])
@jwt_required()
@admin_required()
def update_application_status(app_id):
    application = Application.query.get_or_404(app_id)
    data = request.get_json() or {}

    if not data.get('status'):
        return jsonify({"msg": "Missing status"}), 400

    new_status = data['status']
    if new_status not in ['pending', 'accepted', 'rejected']:
        return jsonify({"msg": "Invalid status"}), 400

    previous_status = application.status
    application.status = new_status

    if previous_status != new_status and new_status in ['accepted', 'rejected']:
        notification = Notification(
            user_id=application.user_id,
            title=(
                "Opportunity Application Accepted"
                if new_status == 'accepted'
                else "Opportunity Application Update"
            ),
            message=f"Your application for '{application.opportunity.title}' has been {new_status}.",
            type='success' if new_status == 'accepted' else 'alert',
        )
        db.session.add(notification)

    db.session.commit()

    return jsonify({"msg": f"Application status updated to {new_status}"}), 200

@admin_apps_bp.route('/<int:app_id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_application(app_id):
    application = Application.query.get_or_404(app_id)
    db.session.delete(application)
    db.session.commit()
    return jsonify({"msg": "Application deleted successfully"}), 200

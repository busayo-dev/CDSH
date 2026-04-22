from flask import Blueprint, request, jsonify
from app.models.models import EventRegistration, Event, Notification
from app import db
from app.utils.auth import admin_required
from flask_jwt_extended import jwt_required

admin_event_apps_bp = Blueprint('admin_event_apps', __name__)

@admin_event_apps_bp.route('/', methods=['GET'])
@jwt_required()
@admin_required()
def get_all_event_applications():
    """Get all event applications/registrations"""
    registrations = EventRegistration.query.all()
    return jsonify([{
        "id": r.id,
        "user_id": r.user_id,
        "user_name": r.student.profile.full_name if r.student.profile else "User",
        "event_id": r.event_id,
        "event_title": r.event.title,
        "status": r.status,
        "registered_at": r.registered_at.isoformat(),
        "attended": r.attended
    } for r in registrations]), 200

@admin_event_apps_bp.route('/event/<int:event_id>', methods=['GET'])
@jwt_required()
@admin_required()
def get_event_applications(event_id):
    """Get all applications for a specific event"""
    event = Event.query.get_or_404(event_id)
    registrations = EventRegistration.query.filter_by(event_id=event_id).all()
    
    return jsonify({
        "event_id": event.id,
        "event_title": event.title,
        "max_participants": event.max_participants,
        "total_applications": len(registrations),
        "accepted_count": len([r for r in registrations if r.status == 'accepted']),
        "pending_count": len([r for r in registrations if r.status == 'pending']),
        "rejected_count": len([r for r in registrations if r.status == 'rejected']),
        "applications": [{
            "id": r.id,
            "user_id": r.user_id,
            "user_name": r.student.profile.full_name if r.student.profile else "User",
            "user_email": r.student.email,
            "status": r.status,
            "registered_at": r.registered_at.isoformat(),
            "attended": r.attended
        } for r in registrations]
    }), 200

@admin_event_apps_bp.route('/<int:registration_id>/status', methods=['PUT'])
@jwt_required()
@admin_required()
def update_event_application_status(registration_id):
    """Update the status of an event application"""
    registration = EventRegistration.query.get_or_404(registration_id)
    data = request.get_json() or {}

    if not data.get('status'):
        return jsonify({"msg": "Missing status"}), 400

    new_status = data['status']
    if new_status not in ['pending', 'accepted', 'rejected']:
        return jsonify({"msg": "Invalid status"}), 400

    # Check if accepting would exceed max participants
    if new_status == 'accepted' and registration.event.max_participants:
        accepted_count = EventRegistration.query.filter_by(
            event_id=registration.event_id,
            status='accepted'
        ).count()
        
        # If this registration is already accepted, don't count it again
        if registration.status != 'accepted' and accepted_count >= registration.event.max_participants:
            return jsonify({
                "msg": "Cannot accept: event has reached maximum participants",
                "max_participants": registration.event.max_participants,
                "current_accepted": accepted_count
            }), 400

    previous_status = registration.status
    registration.status = new_status

    if previous_status != new_status and new_status in ['accepted', 'rejected']:
        notification = Notification(
            user_id=registration.user_id,
            title=(
                "Event Application Accepted"
                if new_status == 'accepted'
                else "Event Application Update"
            ),
            message=f"Your application for '{registration.event.title}' has been {new_status}.",
            type='success' if new_status == 'accepted' else 'alert',
        )
        db.session.add(notification)

    db.session.commit()

    return jsonify({
        "msg": f"Event application status updated to {new_status}",
        "registration_id": registration.id,
        "status": new_status
    }), 200

@admin_event_apps_bp.route('/<int:registration_id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_event_application(registration_id):
    """Delete an event application"""
    registration = EventRegistration.query.get_or_404(registration_id)
    db.session.delete(registration)
    db.session.commit()
    return jsonify({"msg": "Event application deleted successfully"}), 200

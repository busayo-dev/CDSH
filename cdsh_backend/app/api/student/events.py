from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.models import Event, EventRegistration, User
from app import db
from datetime import datetime

student_events_bp = Blueprint('student_events', __name__)

@student_events_bp.route('/register', methods=['POST'])
@jwt_required()
def register_for_event():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data or not data.get('event_id'):
        return jsonify({"msg": "Missing event_id"}), 400
        
    event_id = data['event_id']
    event = Event.query.get_or_404(event_id)
    
    # Check if event has already passed
    if event.event_date < datetime.utcnow():
        return jsonify({"msg": "This event has already passed"}), 400
        
    # Check for duplicate registration
    existing_reg = EventRegistration.query.filter_by(user_id=user_id, event_id=event_id).first()
    if existing_reg:
        return jsonify({"msg": "You are already registered for this event"}), 400
        
    # Check capacity based on accepted registrations only
    if event.max_participants:
        accepted_regs = EventRegistration.query.filter_by(
            event_id=event_id,
            status='accepted'
        ).count()
        if accepted_regs >= event.max_participants:
            return jsonify({"msg": "This event is already full"}), 400
    
    # Create registration with pending status (needs admin approval)
    new_reg = EventRegistration(
        user_id=user_id,
        event_id=event_id,
        status='pending'
    )
    
    db.session.add(new_reg)
    db.session.commit()
    
    # Check for achievements
    from app.services.achievement_service import check_and_award_achievements
    check_and_award_achievements(user_id)
    
    return jsonify({
        "msg": "Registered for event successfully. Awaiting admin approval.",
        "registration_id": new_reg.id,
        "status": "pending"
    }), 201

@student_events_bp.route('/my-registrations', methods=['GET'])
@jwt_required()
def get_my_registrations():
    user_id = get_jwt_identity()
    registrations = EventRegistration.query.filter_by(user_id=user_id).all()
    
    return jsonify([{
        "id": r.id,
        "event_id": r.event_id,
        "event_title": r.event.title,
            "event_date": r.event.event_date.isoformat(),
            "event_location": r.event.location,
        "registered_at": r.registered_at.isoformat(),
        "status": r.status,
        "attended": r.attended
    } for r in registrations]), 200

@student_events_bp.route('/unregister/<int:event_id>', methods=['DELETE'])
@jwt_required()
def unregister_from_event(event_id):
    user_id = get_jwt_identity()
    registration = EventRegistration.query.filter_by(user_id=user_id, event_id=event_id).first_or_404()
    
    # Check if event has already passed
    if registration.event.event_date < datetime.utcnow():
        return jsonify({"msg": "Cannot unregister from a past event"}), 400
        
    db.session.delete(registration)
    db.session.commit()
    
    return jsonify({"msg": "Unregistered from event successfully"}), 200

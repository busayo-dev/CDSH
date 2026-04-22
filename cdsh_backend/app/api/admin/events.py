from flask import Blueprint, request, jsonify
from app.models.models import Event
from app import db
from app.utils.auth import admin_required
from flask_jwt_extended import jwt_required
from datetime import datetime

admin_events_bp = Blueprint('admin_events', __name__)

@admin_events_bp.route('/', methods=['POST'])
@jwt_required()
@admin_required()
def create_event():
    data = request.get_json()
    
    if not data or not data.get('title') or not data.get('event_date'):
        return jsonify({"msg": "Missing required fields"}), 400
        
    try:
        event_date = datetime.fromisoformat(data['event_date'])
    except ValueError:
        return jsonify({"msg": "Invalid date format"}), 400
        
    new_event = Event(
        title=data['title'],
        description=data.get('description', ''),
        event_date=event_date,
        location=data.get('location', ''),
        max_participants=data.get('max_participants')
    )
    
    db.session.add(new_event)
    db.session.commit()
    
    return jsonify({"msg": "Event created successfully", "id": new_event.id}), 201

@admin_events_bp.route('/', methods=['GET'])
@jwt_required()
@admin_required()
def get_all_events():
    events = Event.query.all()
    return jsonify([{
        "id": e.id,
        "title": e.title,
        "description": e.description,
        "event_date": e.event_date.isoformat(),
        "location": e.location,
        "max_participants": e.max_participants,
        "created_at": e.created_at.isoformat()
    } for e in events]), 200

@admin_events_bp.route('/<int:event_id>', methods=['GET'])
@jwt_required()
@admin_required()
def get_event(event_id):
    event = Event.query.get_or_404(event_id)
    return jsonify({
        "id": event.id,
        "title": event.title,
        "description": event.description,
        "event_date": event.event_date.isoformat(),
        "location": event.location,
        "max_participants": event.max_participants,
        "created_at": event.created_at.isoformat()
    }), 200

@admin_events_bp.route('/<int:event_id>', methods=['PUT'])
@jwt_required()
@admin_required()
def update_event(event_id):
    event = Event.query.get_or_404(event_id)
    data = request.get_json()
    
    if 'title' in data: event.title = data['title']
    if 'description' in data: event.description = data['description']
    if 'event_date' in data:
        try:
            event.event_date = datetime.fromisoformat(data['event_date'])
        except ValueError:
            return jsonify({"msg": "Invalid date format"}), 400
    if 'location' in data: event.location = data['location']
    if 'max_participants' in data: event.max_participants = data['max_participants']
    
    db.session.commit()
    return jsonify({"msg": "Event updated successfully"}), 200

@admin_events_bp.route('/<int:event_id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_event(event_id):
    event = Event.query.get_or_404(event_id)
    db.session.delete(event)
    db.session.commit()
    return jsonify({"msg": "Event deleted successfully"}), 200

from flask import Blueprint, request, jsonify
from app.models.models import Event, EventRegistration
from datetime import datetime

public_events_bp = Blueprint('public_events', __name__)

@public_events_bp.route('/', methods=['GET'])
def get_public_events():
    # Filtering
    query = Event.query
    
    # Only show upcoming if requested
    if request.args.get('upcoming') == 'true':
        query = query.filter(Event.event_date > datetime.utcnow())
        
    events = query.all()
    
    result = []
    for e in events:
        accepted_count = EventRegistration.query.filter_by(
            event_id=e.id,
            status='accepted'
        ).count()
        is_full = e.max_participants and accepted_count >= e.max_participants
        
        result.append({
            "id": e.id,
            "title": e.title,
            "description": e.description,
            "event_date": e.event_date.isoformat(),
            "location": e.location,
            "max_participants": e.max_participants,
            "current_participants": accepted_count,
            "is_full": is_full
        })
    
    return jsonify(result), 200

@public_events_bp.route('/<int:event_id>', methods=['GET'])
def get_public_event(event_id):
    event = Event.query.get_or_404(event_id)
    
    accepted_count = EventRegistration.query.filter_by(
        event_id=event_id,
        status='accepted'
    ).count()
    is_full = event.max_participants and accepted_count >= event.max_participants
    
    return jsonify({
        "id": event.id,
        "title": event.title,
        "description": event.description,
        "event_date": event.event_date.isoformat(),
        "location": event.location,
        "max_participants": event.max_participants,
        "current_participants": accepted_count,
        "is_full": is_full
    }), 200

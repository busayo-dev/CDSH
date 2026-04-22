from flask import Blueprint, request, jsonify
from app.models.models import Opportunity
from datetime import datetime

public_opp_bp = Blueprint('public_opp', __name__)

@public_opp_bp.route('/', methods=['GET'])
def get_public_opportunities():
    # Filtering
    category = request.args.get('category')
    opp_type = request.args.get('type')
    status = request.args.get('status', 'open')
    
    query = Opportunity.query
    
    if category:
        query = query.filter_by(category=category)
    if opp_type:
        query = query.filter_by(type=opp_type)
    if status:
        query = query.filter_by(status=status)
        
    # Only show non-expired if requested
    if request.args.get('active') == 'true':
        query = query.filter(Opportunity.deadline > datetime.utcnow())
        
    opps = query.all()
    
    return jsonify([{
        "id": o.id,
        "title": o.title,
        "description": o.description,
        "category": o.category,
        "type": o.type,
        "deadline": o.deadline.isoformat(),
        "location": o.location,
        "status": o.status
    } for o in opps]), 200

@public_opp_bp.route('/<int:opp_id>', methods=['GET'])
def get_public_opportunity(opp_id):
    opp = Opportunity.query.get_or_404(opp_id)
    return jsonify({
        "id": opp.id,
        "title": opp.title,
        "description": opp.description,
        "category": opp.category,
        "type": opp.type,
        "deadline": opp.deadline.isoformat(),
        "location": opp.location,
        "status": opp.status
    }), 200

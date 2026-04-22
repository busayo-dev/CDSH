from flask import Blueprint, request, jsonify
from app.models.models import Opportunity
from app import db
from app.utils.auth import admin_required
from flask_jwt_extended import jwt_required
from datetime import datetime

admin_opp_bp = Blueprint('admin_opp', __name__)

@admin_opp_bp.route('/', methods=['POST'])
@jwt_required()
@admin_required()
def create_opportunity():
    data = request.get_json()
    
    if not data or not data.get('title') or not data.get('deadline'):
        return jsonify({"msg": "Missing required fields"}), 400
        
    try:
        deadline = datetime.fromisoformat(data['deadline'])
    except ValueError:
        return jsonify({"msg": "Invalid deadline format. Use ISO format (YYYY-MM-DDTHH:MM:SS)"}), 400
        
    new_opp = Opportunity(
        title=data['title'],
        description=data.get('description', ''),
        category=data.get('category', 'General'),
        type=data.get('type', 'career'),
        deadline=deadline,
        location=data.get('location', ''),
        status=data.get('status', 'open')
    )
    
    db.session.add(new_opp)
    db.session.commit()
    
    return jsonify({"msg": "Opportunity created successfully", "id": new_opp.id}), 201

@admin_opp_bp.route('/', methods=['GET'])
@jwt_required()
@admin_required()
def get_all_opportunities():
    opps = Opportunity.query.all()
    return jsonify([{
        "id": o.id,
        "title": o.title,
        "category": o.category,
        "type": o.type,
        "deadline": o.deadline.isoformat(),
        "status": o.status,
        "created_at": o.created_at.isoformat()
    } for o in opps]), 200

@admin_opp_bp.route('/<int:opp_id>', methods=['GET'])
@jwt_required()
@admin_required()
def get_opportunity(opp_id):
    opp = Opportunity.query.get_or_404(opp_id)
    return jsonify({
        "id": opp.id,
        "title": opp.title,
        "description": opp.description,
        "category": opp.category,
        "type": opp.type,
        "deadline": opp.deadline.isoformat(),
        "location": opp.location,
        "status": opp.status,
        "created_at": opp.created_at.isoformat()
    }), 200

@admin_opp_bp.route('/<int:opp_id>', methods=['PUT'])
@jwt_required()
@admin_required()
def update_opportunity(opp_id):
    opp = Opportunity.query.get_or_404(opp_id)
    data = request.get_json()
    
    if 'title' in data: opp.title = data['title']
    if 'description' in data: opp.description = data['description']
    if 'category' in data: opp.category = data['category']
    if 'type' in data: opp.type = data['type']
    if 'deadline' in data: 
        try:
            opp.deadline = datetime.fromisoformat(data['deadline'])
        except ValueError:
            return jsonify({"msg": "Invalid deadline format"}), 400
    if 'location' in data: opp.location = data['location']
    if 'status' in data: opp.status = data['status']
    
    db.session.commit()
    return jsonify({"msg": "Opportunity updated successfully"}), 200

@admin_opp_bp.route('/<int:opp_id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_opportunity(opp_id):
    opp = Opportunity.query.get_or_404(opp_id)
    db.session.delete(opp)
    db.session.commit()
    return jsonify({"msg": "Opportunity deleted successfully"}), 200

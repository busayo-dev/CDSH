from flask import Blueprint, request, jsonify
from app.models.models import User, Profile
from app import db
from app.utils.auth import admin_required
from flask_jwt_extended import jwt_required

admin_users_bp = Blueprint('admin_users', __name__)

@admin_users_bp.route('/', methods=['GET'])
@jwt_required()
@admin_required()
def get_all_users():
    users = User.query.all()
    return jsonify([{
        "id": u.id,
        "email": u.email,
        "full_name": u.profile.full_name if u.profile else "User",
        "role": u.role,
        "created_at": u.created_at.isoformat()
    } for u in users]), 200

@admin_users_bp.route('/<int:user_id>', methods=['GET'])
@jwt_required()
@admin_required()
def get_user(user_id):
    user = User.query.get_or_404(user_id)
    return jsonify({
        "id": user.id,
        "email": user.email,
        "full_name": user.profile.full_name if user.profile else "User",
        "role": user.role,
        "bio": user.profile.bio if user.profile else "",
        "avatar_url": user.profile.avatar_url if user.profile else None,
        "created_at": user.created_at.isoformat()
    }), 200

@admin_users_bp.route('/<int:user_id>', methods=['PUT'])
@jwt_required()
@admin_required()
def update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json()
    
    if 'role' in data: 
        user.role = data['role']
    
    # Update profile fields
    if not user.profile:
        user.profile = Profile(user_id=user.id, full_name="User")
        db.session.add(user.profile)
        
    if 'full_name' in data: 
        user.profile.full_name = data['full_name']
    if 'bio' in data: 
        user.profile.bio = data['bio']
    if 'avatar_url' in data: 
        user.profile.avatar_url = data['avatar_url']
    
    db.session.commit()
    return jsonify({"msg": "User updated successfully"}), 200

@admin_users_bp.route('/<int:user_id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_user(user_id):
    user = User.query.get_or_404(user_id)
    if user.role == 'admin' and User.query.filter_by(role='admin').count() <= 1:
        return jsonify({"msg": "Cannot delete the last admin"}), 400
        
    db.session.delete(user)
    db.session.commit()
    return jsonify({"msg": "User deleted successfully"}), 200

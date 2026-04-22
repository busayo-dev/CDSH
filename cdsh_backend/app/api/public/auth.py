from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, get_jwt_identity, jwt_required
from app.models.models import User, Profile
from app import db, bcrypt
from datetime import timedelta

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if not data or not data.get('email') or not data.get('password') or not data.get('full_name'):
        return jsonify({"msg": "Missing required fields"}), 400
    
    if User.query.filter_by(email=data['email']).first():
        return jsonify({"msg": "User already exists"}), 400
    
    # Registration is strictly for students. Admins are seeded or created by existing admins.
    role = 'student'
    
    new_user = User(
        email=data['email'],
        role=role
    )
    new_user.set_password(data['password'])
    
    db.session.add(new_user)
    db.session.flush() # Get the user ID before commit
    
    # Create the profile for the new user
    new_profile = Profile(
        user_id=new_user.id,
        full_name=data['full_name']
    )
    db.session.add(new_profile)
    db.session.commit()
    
    return jsonify({"msg": "User registered successfully", "role": role}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    if not data or not data.get('email') or not data.get('password'):
        return jsonify({"msg": "Missing email or password"}), 400
    
    user = User.query.filter_by(email=data['email']).first()
    
    if user and user.check_password(data['password']):
        access_token = create_access_token(identity=str(user.id), expires_delta=timedelta(days=1))
        
        # Get profile info if it exists
        full_name = user.profile.full_name if user.profile else "User"
        avatar_url = user.profile.avatar_url if user.profile else None
        
        return jsonify({
            "access_token": access_token,
            "user": {
                "id": user.id,
                "email": user.email,
                "full_name": full_name,
                "avatar_url": avatar_url,
                "role": user.role
            }
        }), 200
    
    return jsonify({"msg": "Invalid email or password"}), 401

@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({"msg": "User not found"}), 404
    
    # Get profile info if it exists
    full_name = user.profile.full_name if user.profile else "User"
    bio = user.profile.bio if user.profile else ""
    avatar_url = user.profile.avatar_url if user.profile else None
        
    return jsonify({
        "id": user.id,
        "email": user.email,
        "full_name": full_name,
        "role": user.role,
        "bio": bio,
        "avatar_url": avatar_url,
        "created_at": user.created_at.isoformat()
    }), 200

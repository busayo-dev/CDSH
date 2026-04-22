from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.models import Notification
from app import db

student_notifications_bp = Blueprint('student_notifications', __name__)

@student_notifications_bp.route('/', methods=['GET'])
@jwt_required()
def get_my_notifications():
    user_id = get_jwt_identity()
    notifications = Notification.query.filter_by(user_id=user_id)\
        .order_by(Notification.created_at.desc()).all()
        
    return jsonify([{
        "id": n.id,
        "title": n.title,
        "message": n.message,
        "type": n.type or 'info',
        "is_read": n.is_read,
        "read": n.is_read,
        "created_at": n.created_at.isoformat()
    } for n in notifications]), 200

@student_notifications_bp.route('/<int:notification_id>/read', methods=['PUT'])
@jwt_required()
def mark_as_read(notification_id):
    user_id = get_jwt_identity()
    notification = Notification.query.filter_by(id=notification_id, user_id=user_id).first_or_404()
    
    notification.is_read = True
    db.session.commit()
    
    return jsonify({"msg": "Notification marked as read"}), 200

@student_notifications_bp.route('/read-all', methods=['PUT'])
@jwt_required()
def mark_all_as_read():
    user_id = get_jwt_identity()
    Notification.query.filter_by(user_id=user_id, is_read=False).update({"is_read": True})
    db.session.commit()
    
    return jsonify({"msg": "All notifications marked as read"}), 200

@student_notifications_bp.route('/unread-count', methods=['GET'])
@jwt_required()
def get_unread_count():
    user_id = get_jwt_identity()
    count = Notification.query.filter_by(user_id=user_id, is_read=False).count()
    
    return jsonify({"unread_count": count}), 200

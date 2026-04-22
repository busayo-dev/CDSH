from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app import db
from app.models.models import Notification, User
from app.utils.auth import admin_required

admin_notifications_bp = Blueprint('admin_notifications', __name__)


@admin_notifications_bp.route('/broadcast', methods=['POST'])
@jwt_required()
@admin_required()
def broadcast_notification():
    data = request.get_json() or {}

    if not data.get('title') or not data.get('message'):
        return jsonify({'msg': 'Missing title or message'}), 400

    notification_type = data.get('type', 'info')
    users = User.query.all()
    for user in users:
        notification = Notification(
            user_id=user.id,
            title=data['title'],
            message=data['message'],
            type=notification_type,
        )
        db.session.add(notification)

    db.session.commit()
    return jsonify({'msg': f'Notification broadcasted to {len(users)} users'}), 201


@admin_notifications_bp.route('/user/<int:user_id>', methods=['POST'])
@jwt_required()
@admin_required()
def send_user_notification(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}

    if not data.get('title') or not data.get('message'):
        return jsonify({'msg': 'Missing title or message'}), 400

    notification = Notification(
        user_id=user.id,
        title=data['title'],
        message=data['message'],
        type=data.get('type', 'info'),
    )
    db.session.add(notification)
    db.session.commit()

    full_name = user.profile.full_name if user.profile else "User"
    return jsonify({'msg': f'Notification sent to user {full_name}'}), 201

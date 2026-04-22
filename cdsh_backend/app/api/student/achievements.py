from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.models.models import Achievement, UserAchievement
from app.services.achievement_service import build_student_achievement_payload

student_achievements_bp = Blueprint('student_achievements', __name__)


@student_achievements_bp.route('/', methods=['GET'])
@jwt_required()
def get_student_achievements():
    user_id = get_jwt_identity()

    earned_records = UserAchievement.query.filter_by(user_id=user_id).all()
    earned_lookup = {record.achievement_id: record for record in earned_records}
    achievements = Achievement.query.order_by(Achievement.name.asc()).all()

    return jsonify(
        [
            build_student_achievement_payload(user_id, achievement, earned_lookup)
            for achievement in achievements
        ]
    ), 200

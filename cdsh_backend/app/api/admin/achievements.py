from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from sqlalchemy import or_

from app import db
from app.models.models import (
    Achievement,
    Application,
    Event,
    EventRegistration,
    Opportunity,
    User,
    UserAchievement,
    Profile
)
from app.services.achievement_service import bulk_assign_achievements
from app.utils.auth import admin_required

admin_achievements_bp = Blueprint('admin_achievements', __name__)


def serialize_achievement(achievement):
    return {
        'id': achievement.id,
        'name': achievement.name,
        'description': achievement.description,
        'badge_icon': achievement.badge_icon,
        'criteria_type': achievement.criteria_type,
        'criteria_value': achievement.criteria_value,
        'assigned_count': len(achievement.user_achievements),
    }


@admin_achievements_bp.route('/', methods=['POST'])
@jwt_required()
@admin_required()
def create_achievement():
    data = request.get_json() or {}
    if not data.get('name'):
        return jsonify({'msg': 'Missing required fields'}), 400

    new_achievement = Achievement(
        name=data['name'],
        description=data.get('description', ''),
        badge_icon=data.get('badge_icon', 'Trophy'),
        criteria_type=data.get('criteria_type'),
        criteria_value=data.get('criteria_value'),
    )

    db.session.add(new_achievement)
    db.session.commit()

    return jsonify({'msg': 'Achievement created successfully', 'id': new_achievement.id}), 201


@admin_achievements_bp.route('/', methods=['GET'])
@jwt_required()
@admin_required()
def get_all_achievements():
    achievements = Achievement.query.order_by(Achievement.name.asc()).all()
    return jsonify([serialize_achievement(achievement) for achievement in achievements]), 200


@admin_achievements_bp.route('/students', methods=['GET'])
@jwt_required()
@admin_required()
def get_assignable_students():
    search = (request.args.get('search') or '').strip()
    event_id = request.args.get('event_id', type=int)
    opportunity_id = request.args.get('opportunity_id', type=int)
    achievement_id = request.args.get('achievement_id', type=int)

    # Base query (NO JOINS → prevents duplicates)
    query = User.query.filter(User.role == 'student')

    # -----------------------------
    # SAFE FILTERING (Oracle-friendly EXISTS)
    # -----------------------------
    if search:
        query = query.join(Profile, isouter=True).filter(
            or_(
                Profile.full_name.ilike(f'%{search}%'),
                User.email.ilike(f'%{search}%')
            )
        )

    if event_id:
        query = query.filter(
            db.session.query(EventRegistration.id).filter(
                EventRegistration.user_id == User.id,
                EventRegistration.event_id == event_id
            ).exists()
        )

    if opportunity_id:
        query = query.filter(
            db.session.query(Application.id).filter(
                Application.user_id == User.id,
                Application.opportunity_id == opportunity_id
            ).exists()
        )

    if achievement_id:
        query = query.filter(
            db.session.query(UserAchievement.id).filter(
                UserAchievement.user_id == User.id,
                UserAchievement.achievement_id == achievement_id
            ).exists()
        )

    # -----------------------------
    # ORDERING (Oracle-safe fallback)
    # -----------------------------
    query = query.outerjoin(Profile)

    query = query.order_by(
        Profile.full_name.asc().nullslast(),
        User.id.asc()
    )

    students = query.all()

    # -----------------------------
    # BULK DATA PREFETCH (avoid per-user queries)
    # -----------------------------
    student_ids = [s.id for s in students]

    applications_counts = dict(
        db.session.query(Application.user_id, db.func.count(Application.id))
        .filter(Application.user_id.in_(student_ids))
        .group_by(Application.user_id)
        .all()
    )

    events_counts = dict(
        db.session.query(EventRegistration.user_id, db.func.count(EventRegistration.id))
        .filter(EventRegistration.user_id.in_(student_ids))
        .group_by(EventRegistration.user_id)
        .all()
    )

    achievements_map = (
        db.session.query(UserAchievement.user_id, UserAchievement.achievement_id, Achievement.name)
        .join(Achievement, Achievement.id == UserAchievement.achievement_id)
        .filter(UserAchievement.user_id.in_(student_ids))
        .all()
    )

    # restructure achievements
    achievements_dict = {}
    for user_id, achievement_id, name in achievements_map:
        achievements_dict.setdefault(user_id, {
            "ids": [],
            "names": []
        })
        achievements_dict[user_id]["ids"].append(achievement_id)
        achievements_dict[user_id]["names"].append(name)

    # -----------------------------
    # OPTIONAL LABELS
    # -----------------------------
    selected_event = Event.query.get(event_id) if event_id else None
    selected_opportunity = Opportunity.query.get(opportunity_id) if opportunity_id else None

    # -----------------------------
    # RESPONSE BUILD
    # -----------------------------
    payload = []

    for student in students:
        ach = achievements_dict.get(student.id, {"ids": [], "names": []})

        profile_name = (
            getattr(student.profile, "full_name", None)
            if student.profile else None
        )

        payload.append({
            "id": student.id,
            "full_name": profile_name or "User",
            "email": student.email,
            "applications_count": applications_counts.get(student.id, 0),
            "events_count": events_counts.get(student.id, 0),
            "achievements_count": len(ach["ids"]),
            "earned_achievement_ids": ach["ids"],
            "earned_achievement_names": ach["names"],
            "matched_event_id": event_id,
            "matched_opportunity_id": opportunity_id,
        })

    return jsonify({
        "students": payload,
        "filters": {
            "search": search,
            "event_id": event_id,
            "opportunity_id": opportunity_id,
            "achievement_id": achievement_id,
            "event_label": selected_event.title if selected_event else None,
            "opportunity_label": selected_opportunity.title if selected_opportunity else None,
        },
        "total": len(payload),
    }), 200


@admin_achievements_bp.route('/assign', methods=['POST'])
@jwt_required()
@admin_required()
def assign_achievements_to_students():
    data = request.get_json() or {}
    user_ids = data.get('user_ids') or []
    achievement_ids = data.get('achievement_ids') or []

    if not user_ids or not achievement_ids:
        return jsonify({'msg': 'user_ids and achievement_ids are required'}), 400

    students = User.query.filter(User.role == 'student', User.id.in_(user_ids)).all()
    if not students:
        return jsonify({'msg': 'No valid students selected'}), 400

    achievements = Achievement.query.filter(Achievement.id.in_(achievement_ids)).all()
    if not achievements:
        return jsonify({'msg': 'No valid achievements selected'}), 400

    summary = bulk_assign_achievements([student.id for student in students], achievements)

    return jsonify(
        {
            'msg': 'Achievements assigned successfully',
            'selected_students': len(students),
            'selected_achievements': len(achievements),
            **summary,
        }
    ), 200


@admin_achievements_bp.route('/<int:achievement_id>', methods=['PUT'])
@jwt_required()
@admin_required()
def update_achievement(achievement_id):
    achievement = Achievement.query.get_or_404(achievement_id)
    data = request.get_json() or {}

    if 'name' in data:
        achievement.name = data['name']
    if 'description' in data:
        achievement.description = data['description']
    if 'badge_icon' in data:
        achievement.badge_icon = data['badge_icon']
    if 'criteria_type' in data:
        achievement.criteria_type = data['criteria_type']
    if 'criteria_value' in data:
        achievement.criteria_value = data['criteria_value']

    db.session.commit()
    return jsonify({'msg': 'Achievement updated successfully'}), 200


@admin_achievements_bp.route('/<int:achievement_id>', methods=['DELETE'])
@jwt_required()
@admin_required()
def delete_achievement(achievement_id):
    achievement = Achievement.query.get_or_404(achievement_id)
    db.session.delete(achievement)
    db.session.commit()
    return jsonify({'msg': 'Achievement deleted successfully'}), 200

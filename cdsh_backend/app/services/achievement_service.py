from datetime import datetime

from app import db
from app.models.models import (
    Achievement,
    Application,
    EventRegistration,
    Notification,
    Opportunity,
    UserAchievement,
)


def get_achievement_progress(user_id, achievement):
    """Return the current numeric progress for a user against an achievement."""
    if not achievement.criteria_type:
        return 0

    if achievement.criteria_type == 'applications':
        return Application.query.filter_by(user_id=user_id).count()

    if achievement.criteria_type == 'events':
        return EventRegistration.query.filter_by(user_id=user_id, attended=True).count()

    if achievement.criteria_type == 'sustainability':
        return (
            db.session.query(Application)
            .join(Opportunity)
            .filter(Application.user_id == user_id)
            .filter(Opportunity.type == 'sustainability')
            .count()
        )

    return 0


def award_achievement_to_user(
    user_id,
    achievement,
    *,
    notification_title=None,
    notification_message=None,
    earned_at=None,
):
    """Award a single achievement to a user if it has not already been earned."""
    existing_award = UserAchievement.query.filter_by(
        user_id=user_id,
        achievement_id=achievement.id,
    ).first()

    if existing_award:
        return None

    award = UserAchievement(
        user_id=user_id,
        achievement_id=achievement.id,
        earned_at=earned_at or datetime.utcnow(),
    )
    db.session.add(award)

    notification = Notification(
        user_id=user_id,
        title=notification_title or 'New Achievement Earned!',
        message=notification_message
        or f"Congratulations! You've earned the '{achievement.name}' badge.",
        type='achievement',
    )
    db.session.add(notification)

    return award


def build_student_achievement_payload(user_id, achievement, earned_lookup=None):
    """Serialize one achievement for the student-facing achievements page."""
    earned_lookup = earned_lookup or {}
    earned_record = earned_lookup.get(achievement.id)
    progress = get_achievement_progress(user_id, achievement)

    return {
        'id': achievement.id,
        'name': achievement.name,
        'description': achievement.description,
        'badge_icon': achievement.badge_icon,
        'criteria_type': achievement.criteria_type,
        'criteria_value': achievement.criteria_value,
        'earned_date': earned_record.earned_at.isoformat() if earned_record else None,
        'progress': progress,
        'is_earned': earned_record is not None,
    }


def bulk_assign_achievements(user_ids, achievements):
    """Assign one or more achievements to many users and return a summary."""
    assigned_count = 0
    skipped_count = 0
    assignments = []

    for user_id in user_ids:
        for achievement in achievements:
            award = award_achievement_to_user(
                user_id,
                achievement,
                notification_title='Achievement Awarded',
                notification_message=(
                    f"You have been awarded the '{achievement.name}' achievement by the admin team."
                ),
            )
            if award:
                assigned_count += 1
                assignments.append({'user_id': user_id, 'achievement_id': achievement.id})
            else:
                skipped_count += 1

    if assigned_count:
        db.session.commit()

    return {
        'assigned_count': assigned_count,
        'skipped_count': skipped_count,
        'assignments': assignments,
    }


def check_and_award_achievements(user_id):
    """Automatically award any achievements whose criteria have been met."""
    earned_ids = [
        user_achievement.achievement_id
        for user_achievement in UserAchievement.query.filter_by(user_id=user_id).all()
    ]

    if earned_ids:
        available_achievements = Achievement.query.filter(~Achievement.id.in_(earned_ids)).all()
    else:
        available_achievements = Achievement.query.all()

    newly_earned = []

    for achievement in available_achievements:
        # Skip achievements that don't have automatic criteria
        if not achievement.criteria_type or achievement.criteria_value is None:
            continue

        progress = get_achievement_progress(user_id, achievement)
        if progress < achievement.criteria_value:
            continue

        award = award_achievement_to_user(user_id, achievement)
        if award:
            newly_earned.append(achievement.name)

    if newly_earned:
        db.session.commit()

    return newly_earned

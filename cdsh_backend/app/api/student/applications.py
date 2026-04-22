from datetime import datetime

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app import db
from app.models.models import Application, Opportunity

student_apps_bp = Blueprint('student_apps', __name__)


@student_apps_bp.route('/', methods=['POST'])
@jwt_required()
def apply_for_opportunity():
    user_id = get_jwt_identity()
    data = request.get_json()

    if not data or not data.get('opportunity_id'):
        return jsonify({"msg": "Missing opportunity_id"}), 400

    opp_id = data['opportunity_id']
    opportunity = Opportunity.query.get_or_404(opp_id)

    # Check if opportunity is still open
    if opportunity.status != 'open' or opportunity.deadline < datetime.utcnow():
        return jsonify({"msg": "This opportunity is no longer accepting applications"}), 400

    # Check for duplicate application
    existing_app = Application.query.filter_by(user_id=user_id, opportunity_id=opp_id).first()
    if existing_app:
        return jsonify({"msg": "You have already applied for this opportunity"}), 400

    new_app = Application(user_id=user_id, opportunity_id=opp_id, status='pending')

    db.session.add(new_app)
    db.session.commit()

    # Check for achievements
    from app.services.achievement_service import check_and_award_achievements

    check_and_award_achievements(user_id)

    return jsonify({"msg": "Application submitted successfully", "application_id": new_app.id}), 201


@student_apps_bp.route('/', methods=['GET'])
@jwt_required()
def get_my_applications():
    user_id = get_jwt_identity()
    apps = (
        Application.query.filter_by(user_id=user_id)
        .order_by(Application.applied_at.desc())
        .all()
    )

    return jsonify(
        [
            {
                "id": application.id,
                "opportunity_id": application.opportunity_id,
                "opportunity_title": application.opportunity.title,
                "opportunity_category": application.opportunity.category,
                "opportunity_type": application.opportunity.type,
                "opportunity_deadline": application.opportunity.deadline.isoformat()
                if application.opportunity.deadline
                else None,
                "opportunity_location": application.opportunity.location,
                "status": application.status,
                "applied_date": application.applied_at.isoformat() if application.applied_at else None,
                "applied_at": application.applied_at.isoformat() if application.applied_at else None,
                "updated_at": application.updated_at.isoformat() if application.updated_at else None,
            }
            for application in apps
        ]
    ), 200


@student_apps_bp.route('/<int:app_id>', methods=['GET'])
@jwt_required()
def get_application_details(app_id):
    user_id = get_jwt_identity()
    application = Application.query.filter_by(id=app_id, user_id=user_id).first_or_404()

    return jsonify(
        {
            "id": application.id,
            "opportunity": {
                "id": application.opportunity.id,
                "title": application.opportunity.title,
                "description": application.opportunity.description,
                "category": application.opportunity.category,
                "type": application.opportunity.type,
                "deadline": application.opportunity.deadline.isoformat()
                if application.opportunity.deadline
                else None,
                "location": application.opportunity.location,
            },
            "status": application.status,
            "applied_at": application.applied_at.isoformat() if application.applied_at else None,
            "updated_at": application.updated_at.isoformat() if application.updated_at else None,
        }
    ), 200


@student_apps_bp.route('/<int:app_id>', methods=['DELETE'])
@jwt_required()
def withdraw_application(app_id):
    user_id = get_jwt_identity()
    application = Application.query.filter_by(id=app_id, user_id=user_id).first_or_404()

    if application.status != 'pending':
        return jsonify({"msg": "Only pending applications can be withdrawn"}), 400

    db.session.delete(application)
    db.session.commit()

    return jsonify({"msg": "Application withdrawn successfully"}), 200

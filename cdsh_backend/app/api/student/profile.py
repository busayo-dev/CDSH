from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.models import User, Profile
from app import db
import json
from datetime import datetime

student_profile_bp = Blueprint("student_profile", __name__)

def generate_initials_avatar(name):
    """Simple logic to generate a UI-friendly avatar URL based on initials."""
    if not name:
        return "https://ui-avatars.com/api/?name=User"
    initials = "".join([n[0] for n in name.split() if n])
    return f"https://ui-avatars.com/api/?name={initials}&background=random&color=fff"


def calculate_profile_completion(profile):
    total_fields = 18  # Total number of fields in the Profile model (excluding id, user_id, timestamps)
    completed_fields = 0

    if profile.full_name: completed_fields += 1
    if profile.bio: completed_fields += 1
    if profile.avatar_url: completed_fields += 1
    if profile.date_of_birth: completed_fields += 1
    if profile.gender: completed_fields += 1
    if profile.phone_number: completed_fields += 1
    if profile.address_line1: completed_fields += 1
    if profile.city: completed_fields += 1
    if profile.state_province: completed_fields += 1
    if profile.postal_code: completed_fields += 1
    if profile.country: completed_fields += 1
    if profile.department: completed_fields += 1
    if profile.academic_level: completed_fields += 1
    if profile.institution: completed_fields += 1
    if profile.graduation_year: completed_fields += 1
    
    try:
        if profile.skills and json.loads(profile.skills): completed_fields += 1
    except:
        pass
        
    try:
        if profile.interests and json.loads(profile.interests): completed_fields += 1
    except:
        pass
        
    if profile.linkedin_profile or profile.github_profile or profile.website: completed_fields += 1 # Grouped social links

    completion_percentage = (completed_fields / total_fields) * 100
    return round(completion_percentage)


@student_profile_bp.route("/", methods=["GET"])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    user = User.query.get_or_404(user_id)
    profile = Profile.query.filter_by(user_id=user_id).first()

    if not profile:
        # Create a blank profile if one doesn't exist
        # Note: In a real app, this should probably be created at registration
        profile = Profile(user_id=user.id, full_name="User")
        db.session.add(profile)
        db.session.commit()

    profile_data = {
        "id": profile.id,
        "user_id": profile.user_id,
        "full_name": profile.full_name,
        "bio": profile.bio,
        "avatar_url": profile.avatar_url or generate_initials_avatar(profile.full_name),
        "date_of_birth": profile.date_of_birth.isoformat() if profile.date_of_birth else None,
        "gender": profile.gender,
        "phone_number": profile.phone_number,
        "address_line1": profile.address_line1,
        "address_line2": profile.address_line2,
        "city": profile.city,
        "state_province": profile.state_province,
        "postal_code": profile.postal_code,
        "country": profile.country,
        "department": profile.department,
        "academic_level": profile.academic_level,
        "institution": profile.institution,
        "graduation_year": profile.graduation_year,
        "skills": json.loads(profile.skills) if profile.skills else [],
        "interests": json.loads(profile.interests) if profile.interests else [],
        "linkedin_profile": profile.linkedin_profile,
        "github_profile": profile.github_profile,
        "website": profile.website,
        "profile_completion_score": profile.profile_completion_score,
        "created_at": profile.created_at.isoformat(),
        "updated_at": profile.updated_at.isoformat(),
    }

    return jsonify(profile_data), 200


@student_profile_bp.route("/", methods=["PUT"])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    user = User.query.get_or_404(user_id)
    profile = Profile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({"msg": "Profile not found"}), 404

    data = request.get_json()

    if not data:
        return jsonify({"msg": "No data provided"}), 400

    # Update fields
    profile.full_name = data.get("full_name", profile.full_name)
    profile.bio = data.get("bio", profile.bio)
    profile.avatar_url = data.get("avatar_url", profile.avatar_url)
    if not profile.avatar_url and profile.full_name: # Re-generate if avatar_url is cleared and full_name exists
        profile.avatar_url = generate_initials_avatar(profile.full_name)

    if data.get("date_of_birth"):
        try:
            profile.date_of_birth = datetime.fromisoformat(data["date_of_birth"].replace('Z', '+00:00')).date()
        except ValueError:
            pass
            
    profile.gender = data.get("gender", profile.gender)
    profile.phone_number = data.get("phone_number", profile.phone_number)
    profile.address_line1 = data.get("address_line1", profile.address_line1)
    profile.address_line2 = data.get("address_line2", profile.address_line2)
    profile.city = data.get("city", profile.city)
    profile.state_province = data.get("state_province", profile.state_province)
    profile.postal_code = data.get("postal_code", profile.postal_code)
    profile.country = data.get("country", profile.country)
    profile.department = data.get("department", profile.department)
    profile.academic_level = data.get("academic_level", profile.academic_level)
    profile.institution = data.get("institution", profile.institution)
    profile.graduation_year = data.get("graduation_year", profile.graduation_year)
    
    if data.get("skills") is not None:
        profile.skills = json.dumps(data["skills"])
    if data.get("interests") is not None:
        profile.interests = json.dumps(data["interests"])
        
    profile.linkedin_profile = data.get("linkedin_profile", profile.linkedin_profile)
    profile.github_profile = data.get("github_profile", profile.github_profile)
    profile.website = data.get("website", profile.website)

    # Calculate and update profile completion score
    profile.profile_completion_score = calculate_profile_completion(profile)

    db.session.commit()

    return jsonify({
        "msg": "Profile updated successfully",
        "profile": {
            "full_name": profile.full_name,
            "bio": profile.bio,
            "avatar_url": profile.avatar_url,
            "profile_completion_score": profile.profile_completion_score
        }
    }), 200

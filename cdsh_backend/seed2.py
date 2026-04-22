from datetime import datetime, timedelta
from app import create_app, db
from app.models.models import (
    User, Profile, Opportunity, Event, Achievement,
    Application, EventRegistration, UserAchievement, Notification
)
import json

def seed_database():
    app = create_app()
    with app.app_context():
        print("Cleaning up existing data...")
        # Clear in reverse dependency order
        Notification.query.delete()
        UserAchievement.query.delete()
        EventRegistration.query.delete()
        Application.query.delete()
        Achievement.query.delete()
        Event.query.delete()
        Opportunity.query.delete()
        Profile.query.delete()
        User.query.delete()
        db.session.commit()

        # ------------------------------------------------------------------ #
        #  USERS  (2 admins, 10 students)
        # ------------------------------------------------------------------ #
        print("Seeding Users...")

        admin1 = User(
            email="admin@cdsh.com",
            role="admin",
        )
        admin1.set_password("admin123")

        admin2 = User(
            email="programmes@cdsh.com",
            role="admin",
        )
        admin2.set_password("admin456")

        students = []
        student_user_data = [
            ("john.doe@cdsh.com",    "John Doe"),
            ("jane.smith@cdsh.com",  "Jane Smith"),
            ("kwame.mensah@cdsh.com","Kwame Mensah"),
            ("aisha.patel@cdsh.com", "Aisha Patel"),
            ("luca.rossi@cdsh.com",  "Luca Rossi"),
            ("sara.nkrumah@cdsh.com","Sara Nkrumah"),
            ("felix.obi@cdsh.com",   "Felix Obi"),
            ("mei.ling@cdsh.com",    "Mei Ling"),
            ("omar.diallo@cdsh.com", "Omar Diallo"),
            ("nina.boateng@cdsh.com","Nina Boateng"),
        ]
        for email, full_name in student_user_data:
            s = User(email=email, role="student")
            s.set_password("student123")
            students.append(s)

        db.session.add_all([admin1, admin2] + students)
        db.session.commit()

        # ------------------------------------------------------------------ #
        #  PROFILES
        # ------------------------------------------------------------------ #
        print("Seeding Profiles...")

        profile_data = [
            {
                "user": students[0],
                "full_name": "John Doe",
                "bio": "Final-year Mechanical Engineering student passionate about clean energy and sustainable design.",
                "avatar_url": "https://ui-avatars.com/api/?name=John+Doe&background=random&color=fff",
                "date_of_birth": datetime(2000, 5, 15).date(),
                "gender": "Male",
                "phone_number": "+1-555-123-4567",
                "address_line1": "123 University Ave",
                "city": "Accra",
                "country": "Ghana",
                "department": "Mechanical Engineering",
                "academic_level": "Undergraduate",
                "institution": "CDSH University",
                "graduation_year": 2026,
                "skills": json.dumps(["SolidWorks", "AutoCAD", "Renewable Energy", "Project Management"]),
                "interests": json.dumps(["Clean Energy", "Sustainable Design", "Automotive"]), 
                "linkedin_profile": "https://linkedin.com/in/johndoe",
            },
            {
                "user": students[1],
                "full_name": "Jane Smith",
                "bio": "Fine Arts student exploring the intersection of creativity and social impact through design.",
                "avatar_url": "https://ui-avatars.com/api/?name=Jane+Smith&background=random&color=fff",
                "date_of_birth": datetime(2001, 8, 22).date(),
                "gender": "Female",
                "city": "Kumasi",
                "country": "Ghana",
                "department": "Fine Arts",
                "academic_level": "Undergraduate",
                "institution": "CDSH University",
                "graduation_year": 2025,
                "skills": json.dumps(["Graphic Design", "Painting", "Sculpture", "Digital Art"]),
                "interests": json.dumps(["Art History", "Social Impact", "Photography"]),
                "website": "https://janesmithart.com",
            },
            {
                "user": students[2],
                "full_name": "Kwame Mensah",
                "bio": "Computer Science student with a focus on machine learning and data-driven sustainability tools.",
                "avatar_url": "https://ui-avatars.com/api/?name=Kwame+Mensah&background=random&color=fff",
                "date_of_birth": datetime(1999, 11, 30).date(),
                "gender": "Male",
                "city": "Accra",
                "country": "Ghana",
                "department": "Computer Science",
                "academic_level": "Graduate",
                "institution": "CDSH University",
                "graduation_year": 2024,
                "skills": json.dumps(["Python", "Machine Learning", "SQL", "Cloud Computing"]),
                "interests": json.dumps(["AI Ethics", "Sustainable Tech", "Data Science"]),
                "github_profile": "https://github.com/kwamemensah",
            },
            {
                "user": students[3],
                "full_name": "Aisha Patel",
                "bio": "Environmental Science student researching urban green infrastructure and climate adaptation.",
                "avatar_url": "https://ui-avatars.com/api/?name=Aisha+Patel&background=random&color=fff",
                "date_of_birth": datetime(2002, 3, 10).date(),
                "gender": "Female",
                "city": "Tamale",
                "country": "Ghana",
                "department": "Environmental Science",
                "academic_level": "Undergraduate",
                "institution": "CDSH University",
                "graduation_year": 2026,
                "skills": json.dumps(["GIS", "Environmental Policy", "Data Analysis", "Research"]),
                "interests": json.dumps(["Climate Change", "Conservation", "Urban Planning"]),
            },
            {
                "user": students[4],
                "full_name": "Luca Rossi",
                "bio": "Architecture student interested in eco-friendly building design and smart city planning.",
                "avatar_url": "https://ui-avatars.com/api/?name=Luca+Rossi&background=random&color=fff",
                "date_of_birth": datetime(2000, 1, 20).date(),
                "gender": "Male",
                "city": "Accra",
                "country": "Ghana",
                "department": "Architecture",
                "academic_level": "Undergraduate",
                "institution": "CDSH University",
                "graduation_year": 2025,
                "skills": json.dumps(["AutoCAD", "Revit", "SketchUp", "Sustainable Architecture"]),
                "interests": json.dumps(["Urban Design", "Green Building", "Smart Cities"]),
            },
            {
                "user": students[5],
                "full_name": "Sara Nkrumah",
                "bio": "Business Administration student eager to connect with career opportunities in tech and finance.",
                "avatar_url": "https://ui-avatars.com/api/?name=Sara+Nkrumah&background=random&color=fff",
                "date_of_birth": datetime(2001, 7, 1).date(),
                "gender": "Female",
                "city": "Accra",
                "country": "Ghana",
                "department": "Business Administration",
                "academic_level": "Undergraduate",
                "institution": "CDSH University",
                "graduation_year": 2025,
                "skills": json.dumps(["Marketing", "Financial Analysis", "Project Management", "Communication"]),
                "interests": json.dumps(["Fintech", "Entrepreneurship", "Digital Marketing"]),
                "linkedin_profile": "https://linkedin.com/in/sarankrumah",
            },
            {
                "user": students[6],
                "full_name": "Felix Obi",
                "bio": "Civil Engineering student focused on sustainable water management and infrastructure.",
                "avatar_url": "https://ui-avatars.com/api/?name=Felix+Obi&background=random&color=fff",
                "date_of_birth": datetime(2000, 9, 12).date(),
                "gender": "Male",
                "city": "Kumasi",
                "country": "Ghana",
                "department": "Civil Engineering",
                "academic_level": "Undergraduate",
                "institution": "CDSH University",
                "graduation_year": 2026,
                "skills": json.dumps(["Hydrology", "Structural Analysis", "AutoCAD Civil 3D", "Environmental Engineering"]),
                "interests": json.dumps(["Water Resources", "Infrastructure Development", "Sustainable Cities"]),
            },
            {
                "user": students[7],
                "full_name": "Mei Ling",
                "bio": "Data Science student building skills in analytics, visualization, and responsible AI.",
                "avatar_url": "https://ui-avatars.com/api/?name=Mei+Ling&background=random&color=fff",
                "date_of_birth": datetime(2002, 2, 28).date(),
                "gender": "Female",
                "city": "Accra",
                "country": "Ghana",
                "department": "Data Science",
                "academic_level": "Graduate",
                "institution": "CDSH University",
                "graduation_year": 2024,
                "skills": json.dumps(["Python", "R", "SQL", "Data Visualization", "Machine Learning"]),
                "interests": json.dumps(["Big Data", "AI Ethics", "Bioinformatics"]),
                "github_profile": "https://github.com/meiling",
            },
            {
                "user": students[8],
                "full_name": "Omar Diallo",
                "bio": "Marketing student interested in brand strategy and sustainability communication.",
                "avatar_url": "https://ui-avatars.com/api/?name=Omar+Diallo&background=random&color=fff",
                "date_of_birth": datetime(2001, 6, 5).date(),
                "gender": "Male",
                "city": "Accra",
                "country": "Ghana",
                "department": "Marketing",
                "academic_level": "Undergraduate",
                "institution": "CDSH University",
                "graduation_year": 2025,
                "skills": json.dumps(["Digital Marketing", "Content Creation", "SEO", "Brand Management"]),
                "interests": json.dumps(["Consumer Behavior", "Social Media", "Sustainable Business"]),
            },
            {
                "user": students[9],
                "full_name": "Nina Boateng",
                "bio": "Public Health student bridging community engagement with evidence-based health interventions.",
                "avatar_url": "https://ui-avatars.com/api/?name=Nina+Boateng&background=random&color=fff",
                "date_of_birth": datetime(2000, 10, 1).date(),
                "gender": "Female",
                "city": "Kumasi",
                "country": "Ghana",
                "department": "Public Health",
                "academic_level": "Graduate",
                "institution": "CDSH University",
                "graduation_year": 2024,
                "skills": json.dumps(["Epidemiology", "Health Education", "Community Outreach", "Data Analysis"]),
                "interests": json.dumps(["Global Health", "Health Policy", "Disease Prevention"]),
            },
        ]

        profiles = []
        for p_data in profile_data:
            profile = Profile(
                user_id=p_data["user"].id,
                full_name=p_data["full_name"],
                bio=p_data["bio"],
                avatar_url=p_data["avatar_url"],
                date_of_birth=p_data.get("date_of_birth"),
                gender=p_data.get("gender"),
                phone_number=p_data.get("phone_number"),
                address_line1=p_data.get("address_line1"),
                city=p_data.get("city"),
                country=p_data.get("country"),
                department=p_data.get("department"),
                academic_level=p_data.get("academic_level"),
                institution=p_data.get("institution"),
                graduation_year=p_data.get("graduation_year"),
                skills=p_data.get("skills"),
                interests=p_data.get("interests"),
                linkedin_profile=p_data.get("linkedin_profile"),
                github_profile=p_data.get("github_profile"),
                website=p_data.get("website"),
            )
            # Calculate initial completion score
            profile.profile_completion_score = calculate_profile_completion(profile)
            profiles.append(profile)

        db.session.add_all(profiles)
        db.session.commit()

        (s1, s2, s3, s4, s5, s6, s7, s8, s9, s10) = students

        # ------------------------------------------------------------------ #
        #  OPPORTUNITIES  (8 entries)
        # ------------------------------------------------------------------ #
        print("Seeding Opportunities...")

        now = datetime.utcnow()
        opps = [
            Opportunity(
                title="Green Energy Internship",
                description=(
                    "Join our renewable energy team to design and test solar and wind power solutions. "
                    "You will collaborate with engineers on real-world projects and gain hands-on experience "
                    "with energy modelling tools. Ideal for Engineering and Environmental Science students."
                ),
                category="Engineering",
                type="sustainability",
                deadline=now + timedelta(days=30),
                location="Remote",
                status="open"
            ),
            Opportunity(
                title="Full-Stack Software Developer",
                description=(
                    "Join a fast-growing fintech startup as a full-stack developer. Work across React, "
                    "Node.js, and PostgreSQL to build products used by thousands of customers. "
                    "Strong problem-solving skills and enthusiasm for clean code are essential."
                ),
                category="Technology",
                type="career",
                deadline=now + timedelta(days=15),
                location="New York, USA",
                status="open"
            ),
            Opportunity(
                title="Sustainable Urban Planning Placement",
                description=(
                    "Work with city planners and architects on eco-friendly urban development projects. "
                    "Responsibilities include site analysis, stakeholder consultation, and sustainable "
                    "design reviews. Experience with AutoCAD or Revit is a plus."
                ),
                category="Architecture",
                type="sustainability",
                deadline=now - timedelta(days=5),
                location="London, UK",
                status="closed"
            ),
            Opportunity(
                title="Marketing & Communications Specialist",
                description=(
                    "Help shape the voice of our career hub. Develop content for social media, newsletters, "
                    "and events. You will coordinate with students, partners, and programme staff to boost "
                    "engagement and reach."
                ),
                category="Marketing",
                type="career",
                deadline=now + timedelta(days=45),
                location="San Francisco, USA",
                status="open"
            ),
            Opportunity(
                title="Data Analyst — Climate Research",
                description=(
                    "Support a research team analysing large environmental datasets to identify climate trends. "
                    "Proficiency in Python or R, and experience with data visualisation libraries, are required. "
                    "Remote-first role with flexible hours."
                ),
                category="Technology",
                type="sustainability",
                deadline=now + timedelta(days=25),
                location="Remote",
                status="open"
            ),
            Opportunity(
                title="Public Health Project Coordinator",
                description=(
                    "Coordinate community health initiatives across three districts. Duties include scheduling, "
                    "reporting, stakeholder communication, and data collection. Suitable for Public Health or "
                    "Social Sciences students with strong organisational skills."
                ),
                category="Health",
                type="career",
                deadline=now + timedelta(days=20),
                location="Accra, Ghana",
                status="open"
            ),
            Opportunity(
                title="Water & Sanitation Engineering Graduate Programme",
                description=(
                    "A structured 12-month graduate programme with a leading infrastructure firm. Rotations "
                    "cover design, field supervision, and project management. Candidates must hold or expect "
                    "a Civil or Environmental Engineering degree."
                ),
                category="Engineering",
                type="sustainability",
                deadline=now + timedelta(days=60),
                location="Nairobi, Kenya",
                status="open"
            ),
            Opportunity(
                title="Business Development Associate",
                description=(
                    "Support the partnerships team in identifying and onboarding new corporate sponsors. "
                    "Responsibilities include market research, proposal writing, and relationship management. "
                    "Ideal for Business or Economics students with strong communication skills."
                ),
                category="Business",
                type="career",
                deadline=now - timedelta(days=10),
                location="London, UK",
                status="closed"
            ),
        ]
        db.session.add_all(opps)
        db.session.commit()

        # ------------------------------------------------------------------ #
        #  EVENTS  (6 entries)
        # ------------------------------------------------------------------ #
        print("Seeding Events...")

        events = [
            Event(
                title="Career Fair 2026",
                description=(
                    "Meet representatives from over 50 top employers across technology, finance, engineering, "
                    "and the creative industries. Bring your CV and dress professionally. Open to all students."
                ),
                event_date=now + timedelta(days=10),
                location="Main Hall, CDSH Campus",
                max_participants=200
            ),
            Event(
                title="Sustainability Leadership Workshop",
                description=(
                    "An interactive full-day workshop covering climate policy, circular economy principles, "
                    "and how students can drive sustainability in their careers. Lunch and materials included."
                ),
                event_date=now + timedelta(days=20),
                location="Room 101, Learning Centre",
                max_participants=40
            ),
            Event(
                title="Professional Networking Night",
                description=(
                    "An informal evening to connect with alumni and industry professionals. "
                    "Refreshments provided. A great chance to practise your elevator pitch and "
                    "expand your professional network."
                ),
                event_date=now - timedelta(days=2),
                location="Grand Ballroom, CDSH Campus",
                max_participants=80
            ),
            Event(
                title="CV & Interview Skills Bootcamp",
                description=(
                    "A half-day bootcamp with career coaches. Sessions cover CV writing, interview techniques, "
                    "and personal branding. Limited to 30 participants for personalised feedback."
                ),
                event_date=now + timedelta(days=5),
                location="Career Services Office, CDSH Campus",
                max_participants=30
            ),
            Event(
                title="Hackathon for Social Good",
                description=(
                    "24-hour hackathon challenging students to develop innovative tech solutions for pressing "
                    "social and environmental issues. Prizes for top teams. All skill levels welcome."
                ),
                event_date=now + timedelta(days=28),
                location="Innovation Hub, CDSH Campus",
                max_participants=100
            ),
            Event(
                title="Introduction to Data Science for Beginners",
                description=(
                    "Learn the fundamentals of data science, including Python programming, data manipulation "
                    "with Pandas, and basic machine learning concepts. No prior programming experience needed."
                ),
                event_date=now + timedelta(days=14),
                location="Computer Lab 3, CDSH Campus",
                max_participants=50
            ),
        ]
        db.session.add_all(events)
        db.session.commit()

        # ------------------------------------------------------------------ #
        #  APPLICATIONS  (sample applications)
        # ------------------------------------------------------------------ #
        print("Seeding Applications...")

        apps = [
            Application(user_id=s1.id, opportunity_id=opps[0].id, status="accepted", applied_at=now - timedelta(days=10)),
            Application(user_id=s1.id, opportunity_id=opps[1].id, status="pending", applied_at=now - timedelta(days=5)),
            Application(user_id=s2.id, opportunity_id=opps[0].id, status="pending", applied_at=now - timedelta(days=8)),
            Application(user_id=s3.id, opportunity_id=opps[1].id, status="rejected", applied_at=now - timedelta(days=12)),
            Application(user_id=s4.id, opportunity_id=opps[4].id, status="accepted", applied_at=now - timedelta(days=15)),
            Application(user_id=s5.id, opportunity_id=opps[2].id, status="rejected", applied_at=now - timedelta(days=20)),
            Application(user_id=s6.id, opportunity_id=opps[3].id, status="pending", applied_at=now - timedelta(days=7)),
            Application(user_id=s7.id, opportunity_id=opps[6].id, status="accepted", applied_at=now - timedelta(days=18)),
            Application(user_id=s8.id, opportunity_id=opps[4].id, status="pending", applied_at=now - timedelta(days=6)),
            Application(user_id=s9.id, opportunity_id=opps[3].id, status="accepted", applied_at=now - timedelta(days=11)),
            Application(user_id=s10.id, opportunity_id=opps[5].id, status="pending", applied_at=now - timedelta(days=9)),
        ]
        db.session.add_all(apps)
        db.session.commit()

        # ------------------------------------------------------------------ #
        #  EVENT_REGISTRATIONS  (sample registrations)
        # ------------------------------------------------------------------ #
        print("Seeding Event Registrations...")

        event_regs = [
            EventRegistration(user_id=s1.id, event_id=events[0].id, status="accepted", registered_at=now - timedelta(days=7), attended=0),
            EventRegistration(user_id=s2.id, event_id=events[1].id, status="pending", registered_at=now - timedelta(days=3), attended=0),
            EventRegistration(user_id=s3.id, event_id=events[0].id, status="accepted", registered_at=now - timedelta(days=10), attended=1),
            EventRegistration(user_id=s4.id, event_id=events[2].id, status="rejected", registered_at=now - timedelta(days=1), attended=0),
            EventRegistration(user_id=s5.id, event_id=events[3].id, status="accepted", registered_at=now - timedelta(days=5), attended=0),
            EventRegistration(user_id=s6.id, event_id=events[0].id, status="pending", registered_at=now - timedelta(days=8), attended=0),
            EventRegistration(user_id=s7.id, event_id=events[4].id, status="accepted", registered_at=now - timedelta(days=12), attended=1),
            EventRegistration(user_id=s8.id, event_id=events[1].id, status="pending", registered_at=now - timedelta(days=4), attended=0),
            EventRegistration(user_id=s9.id, event_id=events[5].id, status="accepted", registered_at=now - timedelta(days=6), attended=0),
            EventRegistration(user_id=s10.id, event_id=events[0].id, status="pending", registered_at=now - timedelta(days=2), attended=0),
        ]
        db.session.add_all(event_regs)
        db.session.commit()

        # ------------------------------------------------------------------ #
        #  ACHIEVEMENTS  (sample achievements)
        # ------------------------------------------------------------------ #
        print("Seeding Achievements...")

        achievements = [
            Achievement(name="First Application", description="Submitted your first application.", badge_icon="award"),
            Achievement(name="Event Attendee", description="Attended your first event.", badge_icon="calendar-check"),
            Achievement(name="Sustainability Champion", description="Participated in 3 sustainability activities.", badge_icon="leaf", criteria_type="sustainability", criteria_value=3),
            Achievement(name="Career Starter", description="Accepted an opportunity.", badge_icon="briefcase"),
            Achievement(name="Hackathon Hero", description="Completed a hackathon.", badge_icon="code"),
        ]
        db.session.add_all(achievements)
        db.session.commit()

        # ------------------------------------------------------------------ #
        #  USER_ACHIEVEMENTS  (sample user achievements)
        # ------------------------------------------------------------------ #
        print("Seeding User Achievements...")

        user_achievements = [
            UserAchievement(user_id=s1.id, achievement_id=achievements[0].id, earned_at=now - timedelta(days=9)),
            UserAchievement(user_id=s3.id, achievement_id=achievements[1].id, earned_at=now - timedelta(days=9)),
            UserAchievement(user_id=s4.id, achievement_id=achievements[0].id, earned_at=now - timedelta(days=14)),
            UserAchievement(user_id=s1.id, achievement_id=achievements[3].id, earned_at=now - timedelta(days=8)),
            UserAchievement(user_id=s7.id, achievement_id=achievements[1].id, earned_at=now - timedelta(days=11)),
            UserAchievement(user_id=s9.id, achievement_id=achievements[3].id, earned_at=now - timedelta(days=10)),
        ]
        db.session.add_all(user_achievements)
        db.session.commit()

        # ------------------------------------------------------------------ #
        #  NOTIFICATIONS  (sample notifications)
        # ------------------------------------------------------------------ #
        print("Seeding Notifications...")

        notifications = [
            Notification(user_id=s1.id, title="Application Accepted!", message="Your application for Green Energy Internship has been accepted.", type="success"),
            Notification(user_id=s1.id, title="New Opportunity Alert", message="Check out the new Full-Stack Software Developer role!", type="info"),
            Notification(user_id=s3.id, title="Event Reminder", message="Don't forget the Career Fair 2026 tomorrow!", type="warning"),
            Notification(user_id=s4.id, title="Application Rejected", message="Your application for Sustainable Urban Planning Placement was not successful.", type="error"),
            Notification(user_id=s5.id, title="Profile Update Needed", message="Complete your profile to unlock more opportunities.", type="info"),
        ]
        db.session.add_all(notifications)
        db.session.commit()

        print("Database seeding complete!")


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
    if profile.skills and json.loads(profile.skills): completed_fields += 1
    if profile.interests and json.loads(profile.interests): completed_fields += 1
    if profile.linkedin_profile or profile.github_profile or profile.website: completed_fields += 1 # Grouped social links

    completion_percentage = (completed_fields / total_fields) * 100
    return round(completion_percentage)

if __name__ == "__main__":
    seed_database()

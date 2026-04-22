import click
from app import create_app, db
# from seed_oracle_db import seed_database
from app.models.models import User, Opportunity, Application, Event, EventRegistration, Achievement, UserAchievement, Notification

app = create_app()

# @app.cli.command('seed')
# def seed():
#     "Seed the database with initial data."
#     seed_database()
#     print("Database seeded!")

if __name__ == '__main__':
    app.run(debug=True)

# CDSH Backend - Production Grade

This is the backend for the Career Development and Sustainability Hub (CDSH), built with Flask, SQLAlchemy, and PostgreSQL (Supabase).

## Features

- **Production-Grade CORS**: Properly handles preflight (OPTIONS) and specific headers.
- **RBAC (Role-Based Access Control)**: Secure admin and student roles.
- **Comprehensive Admin API**: Full CRUD for users, opportunities, events, applications, and achievements.
- **Analytics Dashboard**: Real-time statistics for administrators.
- **Modular Architecture**: Clean separation of models, schemas, and API routes.

## Setup Instructions

1. **Environment Variables**:
   Update the `.env` file with your production secrets and database URL.

   ```env
   DATABASE_URL=postgresql+psycopg2://postgres:piponsuhu12345@db.xkffdsxqpzjrczafiyeo.supabase.co:5432/postgres
   SECRET_KEY=your-secure-secret
   JWT_SECRET_KEY=your-jwt-secret
   ```

2. **Install Dependencies**:

   ```bash
   pip install -r requirements.txt
   ```

3. **Database Migrations**:
   Run the following to initialize your Supabase database:

   ```bash
   flask db upgrade
   ```

4. **Run the Application**:
   ```bash
   python run.py
   ```

## API Documentation (Summary)

- `POST /api/auth/register`: Register a new user (First user becomes Admin).
- `POST /api/auth/login`: Login and receive JWT.
- `GET /api/admin/dashboard/stats`: Admin-only dashboard analytics.
- `GET /api/opportunities`: Public viewing of opportunities.
- `GET /api/events`: Public viewing of events.

## Testing

Run the test suite:

```bash
python test_api.py
```

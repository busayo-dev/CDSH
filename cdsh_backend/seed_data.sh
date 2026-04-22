#!/bin/bash
# Wait for database to be ready (handled by docker-compose healthcheck, but safe to double check)
echo "Waiting for database to be ready..."
sleep 5
echo "Running data seed script..."
python seed2.py
echo "Data seeding completed."

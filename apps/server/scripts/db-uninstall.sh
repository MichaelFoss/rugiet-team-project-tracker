#!/usr/bin/env bash

DB_USER="rugiet_team_project_tracker_user"
DB_NAME="rugiet_team_project_tracker"

echo "Dropping database '$DB_NAME' and role '$DB_USER'..."

dropdb "$DB_NAME" 2>/dev/null || echo "Database '$DB_NAME' not found."
dropuser "$DB_USER" 2>/dev/null || echo "Role '$DB_USER' not found."

echo "🧹 Database cleanup complete."
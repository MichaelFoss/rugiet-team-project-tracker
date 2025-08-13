#!/usr/bin/env bash

DB_USER="rugiet_team_project_tracker_user"
DB_NAME="rugiet_team_project_tracker"

echo "Creating Postgres role '$DB_USER' and database '$DB_NAME'..."

createuser --createdb "$DB_USER" 2>/dev/null || echo "Role '$DB_USER' already exists."
createdb -O "$DB_USER" "$DB_NAME" 2>/dev/null || echo "Database '$DB_NAME' already exists."
psql -d "$DB_NAME" -c "GRANT ALL PRIVILEGES ON DATABASE \"$DB_NAME\" TO \"$DB_USER\";" >/dev/null

echo "✅ Database setup complete."
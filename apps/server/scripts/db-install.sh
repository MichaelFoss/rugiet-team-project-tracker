#!/bin/bash

DB_USER="rugiet_team_project_tracker_user"
DB_NAME="rugiet_team_project_tracker"
PSQL="/opt/homebrew/opt/postgresql@14/bin/psql"
CREATEUSER="/opt/homebrew/opt/postgresql@14/bin/createuser"
CREATEDB="/opt/homebrew/opt/postgresql@14/bin/createdb"

echo "Creating Postgres user '$DB_USER' and database '$DB_NAME'..."

$CREATEUSER $DB_USER --createdb 2>/dev/null || echo "User '$DB_USER' already exists."
$CREATEDB -O $DB_USER $DB_NAME 2>/dev/null || echo "Database '$DB_NAME' already exists."
$PSQL -d $DB_NAME -c "GRANT ALL PRIVILEGES ON DATABASE \"$DB_NAME\" TO $DB_USER;"

echo "✅ Database setup complete."
#!/bin/bash

DB_USER="rugiet_team_project_tracker_user"
DB_NAME="rugiet_team_project_tracker"
DROPDB="/opt/homebrew/opt/postgresql@14/bin/dropdb"
DROPUSER="/opt/homebrew/opt/postgresql@14/bin/dropuser"

echo "Dropping database '$DB_NAME' and user '$DB_USER'..."

$DROPDB $DB_NAME 2>/dev/null || echo "Database '$DB_NAME' does not exist or could not be dropped."
$DROPUSER $DB_USER 2>/dev/null || echo "User '$DB_USER' does not exist or could not be dropped."

echo "🧹 Database cleanup complete."
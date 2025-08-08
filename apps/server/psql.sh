#!/bin/bash

# Load .env from server root
set -a
source "$(dirname "$0")/.env"
set +a

# Parse DATABASE_URL
regex="postgresql:\/\/([^:@]+)(:[^@]*)?@([^:\/]+)(:[0-9]+)?\/([^?]+)"
if [[ $DATABASE_URL =~ $regex ]]; then
  USER="${BASH_REMATCH[1]}"
  HOST="${BASH_REMATCH[3]}"
  PORT="${BASH_REMATCH[4]#:}"  # Strip leading colon if present
  DB="${BASH_REMATCH[5]}"
else
  echo "❌ Invalid DATABASE_URL in .env"
  exit 1
fi

# Fallbacks
PSQL="/opt/homebrew/opt/postgresql@14/bin/psql"
PORT=${PORT:-5432}
HOST=${HOST:-localhost}

echo "Connecting to $DB as $USER@$HOST:$PORT..."
$PSQL -U "$USER" -h "$HOST" -p "$PORT" -d "$DB"


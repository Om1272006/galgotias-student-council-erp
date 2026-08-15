#!/bin/sh
set -e

# Ensure persistent database directory exists
mkdir -p /app/prisma/data

# Check if SQLite database file exists, if not initialize schema and seed
if [ ! -f "/app/prisma/data/dev.db" ]; then
  echo "--> Initializing persistent SQLite database & official GSC seeds..."
  npx prisma db push --schema=/app/prisma/schema.prisma --accept-data-loss
  npx tsx /app/prisma/seed.ts
  echo "--> Database initialization complete."
fi

exec "$@"

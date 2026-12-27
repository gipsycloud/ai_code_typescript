#!/bin/sh
set -e
echo "Installing dependencies..."
# npm install
echo "Running migrations..."
npx prisma migrate deploy   # replace with your migrate command
echo "Starting app..."
exec "$@"
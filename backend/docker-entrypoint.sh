#!/bin/sh
set -e

echo "Running Prisma migrations..."
npx prisma migrate deploy

echo "Running seed (if needed)..."
node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.tenant.count().then(count => {
  if (count === 0) {
    console.log('Seeding database...');
    require('child_process').execSync('npx ts-node prisma/seed.ts', { stdio: 'inherit' });
  } else {
    console.log('Database already seeded, skipping.');
  }
  p.\$disconnect();
}).catch(e => { console.error(e); p.\$disconnect(); });
" 2>/dev/null || echo "Seed check skipped"

echo "Starting application..."
exec node dist/main

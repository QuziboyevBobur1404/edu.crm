#!/bin/bash
# ============================================================
# EduCRM — Production deploy script
# Foydalanish: ./deploy.sh
# Talab: server papkasida .env fayli (.env.production.example asosida) bo'lishi shart
# ============================================================
set -euo pipefail

cd "$(dirname "$0")"

COMPOSE="docker compose -f docker-compose.prod.yml"

if [ ! -f .env ]; then
  echo "Xato: .env fayl topilmadi. .env.production.example dan nusxa oling: cp .env.production.example .env"
  exit 1
fi

echo "==> Git: so'nggi o'zgarishlar olinmoqda..."
git pull

echo "==> Docker image'lar qurilmoqda..."
$COMPOSE build

echo "==> Konteynerlar ishga tushirilmoqda..."
$COMPOSE up -d

echo "==> Postgres tayyor bo'lishini kutmoqda..."
until $COMPOSE exec -T postgres pg_isready -U postgres >/dev/null 2>&1; do
  sleep 2
done

echo "==> Prisma migratsiyalari ishga tushirilmoqda..."
$COMPOSE exec -T backend npx prisma migrate deploy

echo "==> Eskirgan image'lar tozalanmoqda..."
docker image prune -f

echo "==> Tayyor! Konteynerlar holati:"
$COMPOSE ps

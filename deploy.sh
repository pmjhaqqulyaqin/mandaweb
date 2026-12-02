#!/bin/bash
# ============================================================
# Mandaweb — Deploy Website Publik MAN 2 Lombok Timur
# ============================================================
# Hanya me-rebuild dan me-restart container website publik (:3081).
# Database & API di /root/mandaapp TIDAK disentuh.
#
# Cara pakai di VPS:
#   cd /root/mandaweb
#   bash deploy.sh
# ============================================================

set -e

echo ""
echo "================================================"
echo "  Mandaweb — Smart Deploy (mandualotim.sch.id)"
echo "================================================"
echo ""

echo "[1/4] Mengambil kode terbaru dari GitHub..."
if git remote get-url origin >/dev/null 2>&1; then
  git pull origin main
else
  echo "  Remote origin belum diatur, skip git pull."
fi
echo ""

echo "[2/4] Rebuild image container mandaweb (web & php)..."
docker builder prune -f
docker compose build php web
echo ""

echo "[3/4] Menjalankan ulang container mandaweb (:3081)..."
if docker ps -a --format '{{.Names}}' | grep -qx 'mandaapp_web_public'; then
  echo "  -> Menghentikan container transisi lama (mandaapp_web_public)..."
  docker rm -f mandaapp_web_public
fi
docker compose up -d php web
echo ""

echo "[4/4] Verifikasi status container..."
sleep 3
WEB_STATUS=$(docker inspect --format='{{.State.Status}}' mandaweb 2>/dev/null || echo "not found")
echo "  Container mandaweb : $WEB_STATUS"
echo ""

if [ "$WEB_STATUS" = "running" ]; then
  echo "Deploy berhasil! Website https://mandualotim.sch.id sudah aktif."
  echo "  Cek lokal : curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3081/"
  echo "  Cek log   : docker compose logs --tail=20 web"
else
  echo "PERINGATAN: Container mandaweb belum running. Cek log:"
  echo "  docker compose logs --tail=50 web"
  exit 1
fi

#!/bin/bash
# Deploy script - serverda ishlatish uchun
# Serverdagi frontend papkasida bajaring:
set -e

echo "📦 Git pull..."
git pull

echo "📥 Dependencies..."
npm ci || npm install

echo "🔧 Building..."
npm run build

echo "🔄 Restarting PM2..."
# server.js — dist/ ni statik beradi va /api-1c ni 1C serverga proxy qiladi.
# `npx serve -s dist` proxy qilmaydi, shuning uchun API 404 bo'lardi.
pm2 restart frontend --update-env 2>/dev/null || pm2 start server.js --name frontend

echo "✅ Deploy tugadi!"
pm2 status

#!/bin/bash
# ChurnGuard AI — Project Scaffold Script
# Run this ONCE from an empty directory to create the full folder structure.
# Usage: bash scaffold.sh

echo "🚀 Scaffolding ChurnGuard AI project..."

# ─── Backend ────────────────────────────────────────────
mkdir -p backend/model

touch backend/main.py
touch backend/requirements.txt
touch backend/.env.example
touch backend/.env
touch backend/model/README.md

echo "✅ Backend structure created"

# ─── Frontend ───────────────────────────────────────────
mkdir -p frontend/src/app/auth
mkdir -p frontend/src/app/landing
mkdir -p frontend/src/app/dashboard
mkdir -p frontend/src/app/marketing
mkdir -p frontend/src/app/predictor
mkdir -p frontend/src/app/reports
mkdir -p frontend/src/app/loyalty
mkdir -p frontend/src/app/chatbot
mkdir -p frontend/src/app/about
mkdir -p frontend/src/components/layout
mkdir -p frontend/src/components/ui
mkdir -p frontend/src/components/charts
mkdir -p frontend/src/lib
mkdir -p frontend/public/audio

touch frontend/package.json
touch frontend/tsconfig.json
touch frontend/next.config.js
touch frontend/tailwind.config.js
touch frontend/postcss.config.js
touch frontend/.eslintrc.json
touch frontend/.env.example
touch frontend/.env.local

touch frontend/src/app/globals.css
touch frontend/src/app/layout.tsx
touch frontend/src/app/page.tsx
touch frontend/src/app/auth/page.tsx
touch frontend/src/app/landing/page.tsx
touch frontend/src/app/dashboard/page.tsx
touch frontend/src/app/marketing/page.tsx
touch frontend/src/app/predictor/page.tsx
touch frontend/src/app/reports/page.tsx
touch frontend/src/app/loyalty/page.tsx
touch frontend/src/app/chatbot/page.tsx
touch frontend/src/app/about/page.tsx

touch frontend/src/components/layout/AppLayout.tsx
touch frontend/src/components/layout/Sidebar.tsx
touch frontend/src/components/layout/AudioPlayer.tsx

touch frontend/src/lib/supabase.ts
touch frontend/src/lib/api.ts

touch frontend/public/favicon.svg

echo "✅ Frontend structure created"

# ─── Root ────────────────────────────────────────────────
touch .gitignore
touch README.md
touch SETUP_GUIDE.md

echo ""
echo "✅ Project scaffolded successfully!"
echo ""
echo "Next steps:"
echo "  1. Paste all code files from the provided source code"
echo "  2. cd backend && pip install -r requirements.txt"
echo "  3. cd frontend && npm install"
echo "  4. Fill in .env and .env.local with your API keys"
echo "  5. Run: uvicorn main:app --reload  (backend)"
echo "  6. Run: npm run dev               (frontend)"

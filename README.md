# ChurnGuard AI 🛡️

> AI-powered Customer Churn Prediction & Retention Platform for E-commerce

**Stack:** Next.js 14 · FastAPI · Supabase Auth · Groq LLaMA3 · XGBoost · Recharts · Framer Motion

---

## ⚡ Quick Start

### 1. Clone & open
```bash
git clone <your-repo-url>
cd churn-platform
code .
```

### 2. Backend (Terminal 1)
```bash
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env          # then fill in your keys
uvicorn main:app --reload --port 8000
```
→ API docs: http://localhost:8000/docs

### 3. Frontend (Terminal 2)
```bash
cd frontend
npm install
cp .env.example .env.local    # then fill in your keys
npm run dev
```
→ App: http://localhost:3000

---

## 🔑 Required API Keys

| Key | Get it from |
|-----|------------|
| `NEXT_PUBLIC_SUPABASE_URL` | [supabase.com](https://supabase.com) → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same page, `anon public` key |
| `SUPABASE_JWT_SECRET` | Supabase → Settings → API → JWT Secret |
| `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) → Create API Key |

---

## 📁 Structure

```
churn-platform/
├── backend/          FastAPI + ML model + Groq AI
│   ├── main.py
│   ├── requirements.txt
│   └── model/        ← drop churn_model.pkl here
└── frontend/         Next.js 14 + Tailwind + Framer Motion
    └── src/
        ├── app/      9 pages (auth, dashboard, predictor…)
        ├── components/
        └── lib/      Supabase + API clients
```

## 📖 Full Setup Guide

See **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** for step-by-step instructions including:
- How to export your `.pkl` model from Jupyter
- Supabase project creation walkthrough
- Deployment to Vercel + Railway

---

## 🗺️ The 9 Views

| # | Route | Description |
|---|-------|-------------|
| 0 | `/auth` | Glassmorphic Login / Signup (Supabase) |
| 1 | `/landing` | Hero + How it Works + Features |
| 2 | `/dashboard` | KPI cards, bar chart, donut chart, risk ticker |
| 3 | `/marketing` | Category cards → AI strategy (Groq) |
| 4 | `/predictor` | Single gauge predictor + batch CSV upload |
| 5 | `/reports` | High-risk table + CSV download |
| 6 | `/loyalty` | Scatter plot Bronze→Platinum + strategies |
| 7 | `/chatbot` | AI Retention Expert chat (Groq) |
| 8 | `/about` | Team grid + tech stack |

---

Built by **Farah El Akkari · Lamis Chaieb · Ranim Grari · Wiem Aouadi · Ismail Ghozzi**

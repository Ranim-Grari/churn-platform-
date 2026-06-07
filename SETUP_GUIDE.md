# ChurnGuard AI — Complete Setup Guide

> **Full-stack SaaS platform**: Next.js 14 frontend + Python FastAPI backend + Supabase Auth + Groq AI

---

## 📁 Final Directory Structure

```
churn-platform/
├── backend/
│   ├── main.py                  ← FastAPI app (all endpoints)
│   ├── requirements.txt
│   ├── .env                     ← Your secrets (create this)
│   ├── .env.example
│   └── model/
│       ├── README.md
│       └── churn_model.pkl      ← Drop your trained .pkl here
│
└── frontend/
    ├── package.json
    ├── next.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── .env.local               ← Your secrets (create this)
    ├── .env.example
    └── src/
        ├── app/
        │   ├── globals.css
        │   ├── layout.tsx
        │   ├── page.tsx          ← Redirects to /landing
        │   ├── auth/page.tsx     ← Login / Signup
        │   ├── landing/page.tsx
        │   ├── dashboard/page.tsx
        │   ├── marketing/page.tsx
        │   ├── predictor/page.tsx
        │   ├── reports/page.tsx
        │   ├── loyalty/page.tsx
        │   ├── chatbot/page.tsx
        │   └── about/page.tsx
        ├── components/
        │   └── layout/
        │       ├── AppLayout.tsx
        │       ├── Sidebar.tsx
        │       └── AudioPlayer.tsx
        └── lib/
            ├── supabase.ts
            └── api.ts
```

---

## 🖥️ Step 1 — Open in VS Code

1. Open VS Code
2. `File → Open Folder` → select the `churn-platform` folder
3. Open the integrated terminal: `` Ctrl+` `` (backtick)

You'll see the terminal at the bottom. You'll work with **two terminal tabs** simultaneously — one for the backend, one for the frontend.

---

## 🐍 Step 2 — Backend Setup (Python / FastAPI)

### 2a. Navigate to backend
```bash
cd backend
```

### 2b. Create a Python virtual environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

You should see `(venv)` appear in your terminal prompt.

### 2c. Install dependencies
```bash
pip install -r requirements.txt
```

> ⏳ This installs FastAPI, Groq, Scikit-learn, XGBoost, Pandas, and more. Takes ~2 minutes.

### 2d. Create the `.env` file
```bash
# Copy the example
cp .env.example .env
```

Then open `.env` in VS Code and fill in your values (see Supabase + Groq setup below).

### 2e. Add your trained ML model
Copy your `churn_model.pkl` file from your Jupyter Notebook to:
```
backend/model/churn_model.pkl
```

> **Don't have a .pkl yet?** Add this to the end of your Jupyter Notebook and run it:
> ```python
> import joblib
> joblib.dump(model, 'churn_model.pkl')
> print("✅ Model saved!")
> ```
> Then move the generated file to `backend/model/`.
>
> **No model at all?** The API runs in **demo mode** — the UI is fully functional!

---

## ⚡ Step 3 — Supabase Setup (Authentication)

### 3a. Create a Supabase project
1. Go to [https://supabase.com](https://supabase.com)
2. Click **"New Project"**
3. Choose a name (e.g., `churnguard`), set a strong database password, pick a region
4. Click **"Create new project"** — wait ~2 minutes for it to provision

### 3b. Get your API keys
Once the project is ready:
1. In the left sidebar → **Settings** → **API**
2. Copy these two values:

| Key | Where to find it |
|-----|-----------------|
| **Project URL** | Under "Project URL" — looks like `https://xxxxxxxxxxxx.supabase.co` |
| **anon public key** | Under "Project API keys" → `anon` `public` |
| **JWT Secret** | Under "Project API keys" → **JWT Settings** → `JWT Secret` |

### 3c. Configure environment files

**`backend/.env`:**
```env
GROQ_API_KEY=gsk_your_groq_key_here
SUPABASE_JWT_SECRET=your_jwt_secret_here
MODEL_PATH=./model/churn_model.pkl
```

**`frontend/.env.local`:**
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 3d. Enable Email auth in Supabase
1. In Supabase dashboard → **Authentication** → **Providers**
2. Ensure **Email** provider is enabled (it is by default)
3. For local development, go to **Authentication** → **Settings** → disable **"Enable email confirmations"** so you can log in immediately without verifying email

---

## 🤖 Step 4 — Groq API Key (Free!)

1. Go to [https://console.groq.com](https://console.groq.com)
2. Sign up / log in
3. Click **"Create API Key"**
4. Copy the key (starts with `gsk_`)
5. Paste into `backend/.env` as `GROQ_API_KEY`

> Groq provides ultra-fast LLaMA3 inference — free tier is very generous.

---

## ⚛️ Step 5 — Frontend Setup (Next.js)

### 5a. Open a NEW terminal tab in VS Code
Click the `+` icon in the terminal panel, or press `Ctrl+Shift+5`.

### 5b. Navigate to frontend and install
```bash
cd frontend
npm install
```

> ⏳ Installs Next.js, Framer Motion, Recharts, Supabase SDK, etc. Takes ~1 minute.

---

## 🚀 Step 6 — Run Both Servers

You need **two terminal tabs** running simultaneously:

### Terminal 1 — FastAPI Backend
```bash
cd backend
source venv/bin/activate   # (or venv\Scripts\activate on Windows)
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete.
✅ Model loaded from ./model/churn_model.pkl   # or "Demo mode" if no .pkl
```

Test it: open [http://localhost:8000/docs](http://localhost:8000/docs) — you'll see the interactive Swagger UI.

### Terminal 2 — Next.js Frontend
```bash
cd frontend
npm run dev
```

You should see:
```
▲ Next.js 14.x.x
- Local: http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser. 🎉

---

## 🔑 Step 7 — Create Your First Account

1. Go to [http://localhost:3000/auth](http://localhost:3000/auth)
2. Click **"Sign Up"**
3. Enter your email + password (6+ chars)
4. Click **"Create Account"**
5. You'll be automatically redirected to the Dashboard

---

## 🛠️ Troubleshooting

### Backend issues

| Problem | Fix |
|---------|-----|
| `ModuleNotFoundError` | Run `pip install -r requirements.txt` inside `(venv)` |
| `Model file not found` | Drop `churn_model.pkl` in `backend/model/` — or ignore (demo mode works) |
| CORS error in browser | Check `allow_origins` in `main.py` includes `http://localhost:3000` |
| Port 8000 in use | Use `uvicorn main:app --port 8001` and update `.env.local` |

### Frontend issues

| Problem | Fix |
|---------|-----|
| `NEXT_PUBLIC_SUPABASE_URL is not set` | Ensure `.env.local` is in `frontend/` (not root) |
| Login fails with "Invalid credentials" | Make sure "email confirmations" is disabled in Supabase |
| Charts don't load | Check browser console — backend may not be running on port 8000 |
| `npm install` fails | Try `npm install --legacy-peer-deps` |

### TypeScript errors
The project uses TypeScript. If you see type errors in VS Code:
- Install the **TypeScript + ESLint** VS Code extensions
- Run `npm run build` to see all errors at once

---

## 🌐 Deployment (Optional)

### Frontend → Vercel
```bash
npm install -g vercel
cd frontend
vercel
```
Add your env vars in the Vercel dashboard under **Settings → Environment Variables**.

### Backend → Railway / Render
1. Push your repo to GitHub
2. Connect to [Railway.app](https://railway.app) or [Render.com](https://render.com)
3. Set environment variables in the platform dashboard
4. Use start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Update `NEXT_PUBLIC_API_URL` in Vercel to your deployed backend URL

---

## 📊 Dataset Column Reference

Your CSV for batch upload should contain these columns (case-insensitive):

| Column | Description | Range |
|--------|-------------|-------|
| `Tenure` | Months as customer | 0–72 |
| `WarehouseToHome` | Distance km | 0–100 |
| `SatisfactionScore` | 1–5 rating | 1–5 |
| `Complain` | Complaint filed | 0 or 1 |
| `CashbackAmount` | Cashback received | 0–500 |
| `OrderCount` | Number of orders | 0–30 |
| `CouponUsed` | Coupons used | 0–20 |
| `DaySinceLastOrder` | Days since last order | 0–100 |
| `HourSpendOnApp` | Weekly hours on app | 0–10 |

---

## 👥 Team

Built by **Farah El Akkari**, **Lamis Chaieb**, **Ranim Grari**, **Wiem Aouadi**, and **Ismail Ghozzi**.

---

*ChurnGuard AI — Stop Losing Customers Before They Leave* 🛡️

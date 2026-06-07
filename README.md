# Churn-Platform — AI-Powered Customer Churn Prevention Platform

> **Stop losing customers before they leave.**

---

## 🧠 What is Churn-Platform?

Churn-Platform is an AI-powered SaaS platform built for e-commerce business owners who want to **predict customer churn before it happens** and automatically deploy smart retention strategies to keep their customers engaged.

Most businesses only react to churn *after* a customer is already gone. Churn-Platform flips that model — it analyzes your real customer data and flags who is likely to leave, why, and what you should do about it, all before it's too late.

---

## 💡 Why We Built It

As data science students, we noticed a critical gap in how e-commerce businesses handle customer retention: they spend enormous budgets acquiring new customers while quietly losing existing ones — without realizing it until revenue drops.

The data was always there — order history, satisfaction scores, complaint logs, cashback patterns — but it was scattered, unanalyzed, and unused. **Churn-Platform was born to change that.**

We wanted to transform reactive customer service into **proactive, AI-driven retention** by combining real database insights with the power of large language models.

---

## ✨ What It Does

| Feature | Description |
|--------|-------------|
| 📊 **Analytics Dashboard** | Live KPIs: churn rate, satisfaction score, tenure, payment distribution — all from your real Supabase data |
| 🤖 **AI Churn Predictor** | Input a customer's profile and get an instant churn probability score with a recommended retention strategy |
| 🏷️ **Category Marketing** | Click any product category and get a Groq AI-generated marketing retention plan |
| 🏆 **Loyalty Tier Simulator** | Visualize your customers segmented into Bronze / Silver / Gold / Platinum tiers on an interactive scatter plot |
| 💬 **AI Retention Chatbot** | Chat with a Groq-powered AI assistant that answers churn and retention questions conversationally |
| 🚨 **Live Risk Alerts** | A scrolling ticker of high-risk customers flagged by low satisfaction, complaints, or short tenure |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Python FastAPI |
| Database | Supabase (PostgreSQL) |
| AI | Groq API (Llama 3 8B) |
| Deployment | Vercel (frontend) + Railway (backend) |

---

## 👥 Team

Built by data science students at École Polytechnique de Tunisie:

- **Ranim Grari** — ML Engineer & Data Scientist
- **Farah El Akkari** — Full-Stack Developer
- **Lamis Chaieb** — AI/LLM Specialist
- **Wiem Aouadi** — Data Engineer
- **Ismail Ghozzi** — UX/UI Designer

---

## 🚀 How to Run the Project Locally

### Prerequisites
- [Node.js](https://nodejs.org) (version 18 or higher)
- [Python](https://python.org) (version 3.10 or higher)
- A [Supabase](https://supabase.com) project with your e-commerce churn dataset
- A [Groq API key](https://console.groq.com) (free tier available)

---

### 1. Clone the repository

```bash
git clone https://github.com/Ranim-Grari/churn-platform-.git
cd churn-platform-
```

---

### 2. Set up the Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv venv

# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create your environment file
cp .env.example .env
```

Open `backend/.env` and fill in your credentials:

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-supabase-anon-key
GROQ_API_KEY=gsk_your-groq-key
TABLE_NAME=your_table_name
```

Start the backend server:

```bash
uvicorn main:app --reload --port 8000
```

The API will be live at `http://localhost:8000`  
Auto-generated API docs: `http://localhost:8000/docs`

---

### 3. Set up the Frontend

Open a **new terminal** (keep the backend one running):

```bash
cd frontend

# Install dependencies
npm install

# Create your environment file
cp .env.local.example .env.local
```

The `.env.local` file should contain:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Open your browser at `http://localhost:3000` — the green dot in the sidebar means your database is connected.

---

### ⚠️ Important

You need **two terminals open at the same time**:
- Terminal 1 → running the backend (`uvicorn ...`)
- Terminal 2 → running the frontend (`npm run dev`)

Closing either one will break the app.

---

## ☁️ Deployment

- **Backend** → [Railway](https://railway.app): set root directory to `/backend`, add your env variables, it auto-deploys via the `Procfile`
- **Frontend** → [Vercel](https://vercel.com): set root directory to `/frontend`, set `NEXT_PUBLIC_API_URL` to your Railway backend URL
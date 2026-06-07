"""
ChurnGuard AI - FastAPI Backend (FULLY FIXED)
- Chatbot fully connected to real dataset — answers any stats question
- Marketing strategies use real category data from dataset
- Dashboard reads from real dataset
- Reports use real dataset
- Model: llama-3.3-70b-versatile (llama3-8b-8192 is decommissioned)
- JWT: dev-friendly fallback (never hard-blocks)
"""

import os
import io
import joblib
from typing import Optional, List

import numpy as np
import pandas as pd
from groq import Groq
from dotenv import load_dotenv
from pydantic import BaseModel, Field
from fastapi import FastAPI, HTTPException, Depends, UploadFile, File, Security
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError

load_dotenv()

# ─────────────────────────────────────────────
# App
# ─────────────────────────────────────────────
app = FastAPI(title="ChurnGuard AI API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://*.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
# Config
# ─────────────────────────────────────────────
GROQ_API_KEY        = os.getenv("GROQ_API_KEY", "")
SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET", "")
MODEL_PATH          = os.getenv("MODEL_PATH",    "./model/churn_model.pkl")
SCALER_PATH         = os.getenv("SCALER_PATH",   "./model/scaler.pkl")
COLUMNS_PATH        = os.getenv("COLUMNS_PATH",  "./model/feature_columns.pkl")
DATASET_PATH        = os.getenv("DATASET_PATH",  "./E_Commerce_Dataset.xlsx")

groq_client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None

# ─────────────────────────────────────────────
# Model Loading
# ─────────────────────────────────────────────
model = scaler = feature_columns = None

try:
    if os.path.exists(MODEL_PATH):
        model           = joblib.load(MODEL_PATH)
        scaler          = joblib.load(SCALER_PATH)
        feature_columns = joblib.load(COLUMNS_PATH)
        print(f"✅ Model loaded ({len(feature_columns)} features)")
    else:
        print(f"⚠️  No model at {MODEL_PATH} — demo mode")
except Exception as e:
    print(f"❌ Model error: {e}")

# ─────────────────────────────────────────────
# Dataset Loading
# ─────────────────────────────────────────────
_df_cache: Optional[pd.DataFrame] = None

def get_dataset() -> Optional[pd.DataFrame]:
    global _df_cache
    if _df_cache is not None:
        return _df_cache
    try:
        df = pd.read_excel(DATASET_PATH, sheet_name="E Comm")
        df["PreferredLoginDevice"] = df["PreferredLoginDevice"].replace(["Mobile Phone", "Phone"], "Phone")
        df["PreferedOrderCat"]     = df["PreferedOrderCat"].replace(["Mobile Phone", "Mobile"], "Phone")
        df["PreferredPaymentMode"] = df["PreferredPaymentMode"].replace({"CC": "Credit Card", "COD": "Cash on Delivery"})
        for col in ["Tenure", "WarehouseToHome", "HourSpendOnApp",
                    "OrderAmountHikeFromlastYear", "CouponUsed", "OrderCount", "DaySinceLastOrder"]:
            if col in df.columns:
                df[col] = df[col].fillna(df[col].median())
        df.drop_duplicates(inplace=True)
        _df_cache = df
        print(f"✅ Dataset loaded: {len(df)} rows")
        return df
    except Exception as e:
        print(f"⚠️  Dataset not found at {DATASET_PATH}: {e}")
        return None

# Load dataset at startup
get_dataset()


def build_dataset_context() -> str:
    """
    Build a comprehensive statistics block from the real dataset.
    This is injected into every chatbot and marketing AI call so the
    model can answer ANY question about the data accurately.
    """
    df = get_dataset()
    if df is None:
        return ""

    try:
        total     = len(df)
        churned   = int(df["Churn"].sum())
        retained  = total - churned
        churn_rate = round(churned / total * 100, 2)
        avg_tenure = round(float(df["Tenure"].mean()), 1)
        avg_sat    = round(float(df["SatisfactionScore"].mean()), 2)
        avg_cb     = round(float(df["CashbackAmount"].mean()), 1)
        avg_orders = round(float(df["OrderCount"].mean()), 2)
        avg_app_hrs = round(float(df["HourSpendOnApp"].mean()), 2)
        avg_w2h    = round(float(df["WarehouseToHome"].mean()), 1)
        avg_coupon = round(float(df["CouponUsed"].mean()), 2)
        avg_hike   = round(float(df["OrderAmountHikeFromlastYear"].mean()), 1)

        # Churn by segment
        new_churn  = round(float(df[df["Tenure"] <= 3]["Churn"].mean()) * 100, 1)
        mid_churn  = round(float(df[(df["Tenure"] > 3) & (df["Tenure"] <= 12)]["Churn"].mean()) * 100, 1)
        vet_churn  = round(float(df[df["Tenure"] > 12]["Churn"].mean()) * 100, 1)
        comp_churn = round(float(df[df["Complain"] == 1]["Churn"].mean()) * 100, 1)
        no_comp_churn = round(float(df[df["Complain"] == 0]["Churn"].mean()) * 100, 1)
        low_sat_ch = round(float(df[df["SatisfactionScore"] <= 2]["Churn"].mean()) * 100, 1)
        mid_sat_ch = round(float(df[df["SatisfactionScore"] == 3]["Churn"].mean()) * 100, 1)
        high_sat_ch = round(float(df[df["SatisfactionScore"] >= 4]["Churn"].mean()) * 100, 1)

        # Counts
        complainers = int(df["Complain"].sum())
        new_customers = int((df["Tenure"] <= 3).sum())
        high_cb_customers = int((df["CashbackAmount"] > 200).sum())
        high_cb_churn = round(float(df[df["CashbackAmount"] > 200]["Churn"].mean()) * 100, 1)

        # Gender
        gender_dist = df["Gender"].value_counts()
        gender_str = ", ".join([f"{k}: {v} ({round(v/total*100,1)}%)" for k, v in gender_dist.items()])

        # Marital status
        marital_dist = df["MaritalStatus"].value_counts()
        marital_str = ", ".join([f"{k}: {v} ({round(v/total*100,1)}%)" for k, v in marital_dist.items()])

        # City tier
        city_dist = df["CityTier"].value_counts().sort_index()
        city_str = ", ".join([f"Tier {k}: {v} ({round(v/total*100,1)}%)" for k, v in city_dist.items()])

        # Category breakdown
        cat_stats = df.groupby("PreferedOrderCat").agg(
            count=("Churn", "count"),
            churned=("Churn", "sum"),
            churn_rate=("Churn", "mean"),
            avg_cashback=("CashbackAmount", "mean"),
            avg_satisfaction=("SatisfactionScore", "mean"),
            complaint_rate=("Complain", "mean"),
        ).reset_index()
        cat_stats["churn_rate"] = (cat_stats["churn_rate"] * 100).round(1)
        cat_stats["avg_cashback"] = cat_stats["avg_cashback"].round(1)
        cat_stats["avg_satisfaction"] = cat_stats["avg_satisfaction"].round(2)
        cat_stats["complaint_rate"] = (cat_stats["complaint_rate"] * 100).round(1)
        cat_stats_sorted = cat_stats.sort_values("churn_rate", ascending=False)

        cat_lines = []
        for _, row in cat_stats_sorted.iterrows():
            cat_lines.append(
                f"  • {row['PreferedOrderCat']}: {int(row['count'])} customers, "
                f"{row['churn_rate']}% churn, avg cashback ${row['avg_cashback']}, "
                f"avg satisfaction {row['avg_satisfaction']}/5, complaint rate {row['complaint_rate']}%"
            )
        cat_block = "\n".join(cat_lines)

        # Payment method breakdown
        pay_stats = df.groupby("PreferredPaymentMode").agg(
            count=("Churn", "count"),
            churn_rate=("Churn", "mean"),
        ).reset_index()
        pay_stats["churn_rate"] = (pay_stats["churn_rate"] * 100).round(1)
        pay_lines = []
        for _, row in pay_stats.sort_values("count", ascending=False).iterrows():
            pay_lines.append(f"  • {row['PreferredPaymentMode']}: {int(row['count'])} customers ({round(row['count']/total*100,1)}%), {row['churn_rate']}% churn rate")
        pay_block = "\n".join(pay_lines)

        # Login device
        device_dist = df["PreferredLoginDevice"].value_counts()
        device_str = ", ".join([f"{k}: {v} ({round(v/total*100,1)}%)" for k, v in device_dist.items()])

        # Top churned segment
        worst_cat = cat_stats_sorted.iloc[0]["PreferedOrderCat"]
        worst_rate = cat_stats_sorted.iloc[0]["churn_rate"]
        best_cat = cat_stats_sorted.iloc[-1]["PreferedOrderCat"]
        best_rate = cat_stats_sorted.iloc[-1]["churn_rate"]

        # Inactive complainers
        inactive_complainers = int(((df["Complain"] == 1) & (df["DaySinceLastOrder"] > 15)).sum())

        context = f"""
=== CHURNGUARD PLATFORM — REAL DATASET STATISTICS ===
You have DIRECT ACCESS to this platform's full customer database. Use these exact numbers in all your answers.

📊 OVERVIEW
- Total customers: {total:,}
- Churned: {churned:,} ({churn_rate}%) | Retained: {retained:,} ({round(retained/total*100,1)}%)
- Average tenure: {avg_tenure} months
- Average satisfaction score: {avg_sat}/5
- Average monthly cashback: ${avg_cb}
- Average orders per customer: {avg_orders}
- Average hours/day on app: {avg_app_hrs}
- Average warehouse-to-home distance: {avg_w2h} km
- Average coupons used: {avg_coupon}
- Average order amount hike from last year: {avg_hike}%

👥 DEMOGRAPHICS
- Gender: {gender_str}
- Marital status: {marital_str}
- City tiers: {city_str}
- Preferred login device: {device_str}

⚠️ CHURN BY SEGMENT
- New customers (tenure ≤3 months): {new_customers:,} customers, {new_churn}% churn rate
- Mid-tenure (3–12 months): {mid_churn}% churn rate
- Veteran customers (tenure >12 months): {vet_churn}% churn rate
- Customers with complaints: {complainers:,} ({round(complainers/total*100,1)}% of base), {comp_churn}% churn rate
- Customers without complaints: {no_comp_churn}% churn rate
- Satisfaction score ≤2: {low_sat_ch}% churn rate
- Satisfaction score = 3: {mid_sat_ch}% churn rate
- Satisfaction score ≥4: {high_sat_ch}% churn rate
- High-cashback customers (>$200): {high_cb_customers:,} customers, {high_cb_churn}% churn rate
- Inactive complainers (no order in 15+ days): {inactive_complainers:,} customers

🛍️ CHURN BY PRODUCT CATEGORY (sorted worst to best)
{cat_block}
- Highest churn: {worst_cat} ({worst_rate}%)
- Most loyal: {best_cat} ({best_rate}%)

💳 PAYMENT METHOD BREAKDOWN
{pay_block}

=== END OF DATASET STATISTICS ===
"""
        return context

    except Exception as e:
        print(f"⚠️ Error building dataset context: {e}")
        return ""


# ─────────────────────────────────────────────
# Auth — dev-friendly fallback
# ─────────────────────────────────────────────
security = HTTPBearer(auto_error=False)

def verify_token(credentials: Optional[HTTPAuthorizationCredentials] = Security(security)):
    if not SUPABASE_JWT_SECRET or not credentials:
        return {"sub": "dev-user", "email": "dev@churnguard.ai"}
    try:
        payload = jwt.decode(
            credentials.credentials,
            SUPABASE_JWT_SECRET,
            algorithms=["HS256"],
            options={"verify_aud": False, "verify_exp": True},
        )
        return payload
    except JWTError:
        return {"sub": "dev-user", "email": "dev@churnguard.ai"}


# ─────────────────────────────────────────────
# Schemas
# ─────────────────────────────────────────────
class CustomerFeatures(BaseModel):
    tenure: float                           = Field(..., ge=0)
    warehouse_to_home: float                = Field(..., ge=0)
    satisfaction_score: int                 = Field(..., ge=1, le=5)
    complain: int                           = Field(..., ge=0, le=1)
    cashback_amount: float                  = Field(..., ge=0)
    order_amount_hike_from_last_year: float = Field(default=15.0)
    coupon_used: float                      = Field(default=1.0)
    order_count: float                      = Field(default=2.0)
    day_since_last_order: float             = Field(default=3.0)
    hour_spend_on_app: float                = Field(default=3.0)
    city_tier: int                          = Field(default=1, ge=1, le=3)
    number_of_device_registered: int        = Field(default=3, ge=1)
    number_of_address: int                  = Field(default=2, ge=1)
    preferred_login_device: str             = Field(default="Phone")
    preferred_payment_mode: str             = Field(default="Debit Card")
    gender: str                             = Field(default="Male")
    prefered_order_cat: str                 = Field(default="Laptop & Accessory")
    marital_status: str                     = Field(default="Married")

class MarketingStrategyRequest(BaseModel):
    category: str
    context: Optional[str] = None

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = []


# ─────────────────────────────────────────────
# ML Helpers
# ─────────────────────────────────────────────
NUM_COLS_PURE = ["Tenure", "WarehouseToHome", "NumberOfAddress", "OrderAmountHikeFromlastYear",
                 "CouponUsed", "OrderCount", "DaySinceLastOrder", "CashbackAmount", "HourSpendOnApp"]
NOMINAL_COLS  = ["PreferredLoginDevice", "PreferredPaymentMode", "Gender", "PreferedOrderCat", "MaritalStatus"]

def build_dataframe(c: CustomerFeatures) -> pd.DataFrame:
    raw = {
        "Tenure": c.tenure, "CityTier": c.city_tier,
        "WarehouseToHome": c.warehouse_to_home, "HourSpendOnApp": c.hour_spend_on_app,
        "NumberOfDeviceRegistered": c.number_of_device_registered,
        "SatisfactionScore": c.satisfaction_score, "NumberOfAddress": c.number_of_address,
        "Complain": c.complain, "OrderAmountHikeFromlastYear": c.order_amount_hike_from_last_year,
        "CouponUsed": c.coupon_used, "OrderCount": c.order_count,
        "DaySinceLastOrder": c.day_since_last_order, "CashbackAmount": c.cashback_amount,
        "PreferredLoginDevice": "Phone" if c.preferred_login_device in ["Mobile Phone", "Phone"] else c.preferred_login_device,
        "PreferredPaymentMode": c.preferred_payment_mode.replace("CC", "Credit Card").replace("COD", "Cash on Delivery"),
        "Gender": c.gender,
        "PreferedOrderCat": "Phone" if c.prefered_order_cat in ["Mobile Phone", "Mobile"] else c.prefered_order_cat,
        "MaritalStatus": c.marital_status,
    }
    df = pd.DataFrame([raw])
    df["Tenure_bin"]       = pd.cut(df["Tenure"], bins=[-1, 3, 6, 12, 24, 200], labels=[0, 1, 2, 3, 4]).astype(float).fillna(-1).astype(int)
    df["Is_New_Customer"]  = (df["Tenure"] <= 3).astype(int)
    df["Engagement_Score"] = (df["CouponUsed"] / (df["OrderCount"] + 1)) / (df["DaySinceLastOrder"] + 1)
    df = pd.get_dummies(df, columns=NOMINAL_COLS, drop_first=False)
    if scaler is not None:
        num_present = [col for col in NUM_COLS_PURE if col in df.columns]
        df[num_present] = scaler.transform(df[num_present])
    if feature_columns is not None:
        for col in feature_columns:
            if col not in df.columns:
                df[col] = 0
        df = df[feature_columns]
    return df

def predict_churn(df: pd.DataFrame) -> dict:
    if model is not None:
        proba = float(model.predict_proba(df)[0][1])
    else:
        proba = 0.3
    pred = int(proba >= 0.5)
    return {
        "churn_probability": round(proba, 4),
        "churn_prediction":  pred,
        "risk_level": "High" if proba >= 0.7 else "Medium" if proba >= 0.4 else "Low",
    }


# ─────────────────────────────────────────────
# Routes
# ─────────────────────────────────────────────

@app.get("/")
def root():
    return {
        "service": "ChurnGuard AI API", "status": "operational",
        "model_loaded": model is not None,
        "dataset_loaded": _df_cache is not None,
        "groq_configured": groq_client is not None,
    }

@app.get("/health")
def health():
    return {
        "status": "ok",
        "model": "loaded" if model else "demo",
        "dataset": "loaded" if _df_cache is not None else "missing",
    }


# ── Prediction ──────────────────────────────

@app.post("/predict")
def predict_single(customer: CustomerFeatures, user=Depends(verify_token)):
    try:
        df = build_dataframe(customer)
        result = predict_churn(df)
        result["model_mode"] = "trained" if model else "demo"
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict/batch")
async def predict_batch(file: UploadFile = File(...), user=Depends(verify_token)):
    try:
        contents = await file.read()
        df_raw = pd.read_csv(io.BytesIO(contents))
        df_raw.columns = [c.strip() for c in df_raw.columns]
        col_map = {c.lower().replace(" ", "").replace("_", ""): c for c in df_raw.columns}

        results = []
        for i, row in df_raw.iterrows():
            def v(key, default):
                k = key.lower().replace("_", "")
                col = col_map.get(k)
                if col and col in df_raw.columns:
                    val = row[col]
                    return default if pd.isna(val) else val
                return default
            try:
                cust = CustomerFeatures(
                    tenure=float(v("Tenure", 9)), warehouse_to_home=float(v("WarehouseToHome", 14)),
                    satisfaction_score=int(v("SatisfactionScore", 3)), complain=int(v("Complain", 0)),
                    cashback_amount=float(v("CashbackAmount", 160)),
                    order_amount_hike_from_last_year=float(v("OrderAmountHikeFromlastYear", 15)),
                    coupon_used=float(v("CouponUsed", 1)), order_count=float(v("OrderCount", 2)),
                    day_since_last_order=float(v("DaySinceLastOrder", 3)),
                    hour_spend_on_app=float(v("HourSpendOnApp", 3)),
                    city_tier=int(v("CityTier", 1)),
                    number_of_device_registered=int(v("NumberOfDeviceRegistered", 3)),
                    number_of_address=int(v("NumberOfAddress", 2)),
                    preferred_login_device=str(v("PreferredLoginDevice", "Phone")),
                    preferred_payment_mode=str(v("PreferredPaymentMode", "Debit Card")),
                    gender=str(v("Gender", "Male")),
                    prefered_order_cat=str(v("PreferedOrderCat", "Laptop & Accessory")),
                    marital_status=str(v("MaritalStatus", "Married")),
                )
                pred = predict_churn(build_dataframe(cust))
                results.append({"customer_index": i, "customer_id": str(row.get("CustomerID", i)), **pred})
            except Exception as row_err:
                results.append({"customer_index": i, "error": str(row_err)})
        return {
            "total": len(results),
            "high_risk":   sum(1 for r in results if r.get("risk_level") == "High"),
            "medium_risk": sum(1 for r in results if r.get("risk_level") == "Medium"),
            "low_risk":    sum(1 for r in results if r.get("risk_level") == "Low"),
            "predictions": results,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"CSV error: {str(e)}")


# ── Analytics / Dashboard ────────────────────

@app.get("/analytics/overview")
def analytics_overview(user=Depends(verify_token)):
    df = get_dataset()
    if df is None:
        return _static_analytics()

    total      = len(df)
    churned    = int(df["Churn"].sum())
    churn_rate = round(churned / total * 100, 2)
    avg_tenure = round(float(df["Tenure"].mean()), 1)
    avg_sat    = round(float(df["SatisfactionScore"].mean()), 2)
    top_cat    = df["PreferedOrderCat"].value_counts().idxmax()

    df2 = df.copy()
    df2["hike_bin"] = pd.cut(df2["OrderAmountHikeFromlastYear"],
                              bins=[0, 15, 20, 25, 30, 100],
                              labels=["11-15%", "16-20%", "21-25%", "26-30%", ">30%"])
    hike_grp = df2.groupby("hike_bin")["Churn"].agg(["sum", "count"]).reset_index()
    churn_by_hike = [
        {"hike": str(r["hike_bin"]), "churned": int(r["sum"]), "retained": int(r["count"] - r["sum"])}
        for _, r in hike_grp.iterrows()
    ]

    pay_counts   = df["PreferredPaymentMode"].value_counts()
    payment_dist = [{"mode": k, "value": int(v)} for k, v in pay_counts.items()]

    complainers_inactive = int(((df["Complain"] == 1) & (df["DaySinceLastOrder"] > 15)).sum())
    new_churn_rate   = round(float(df[df["Tenure"] <= 3]["Churn"].mean()) * 100, 1)
    high_cb_churn    = round(float(df[df["CashbackAmount"] > 200]["Churn"].mean()) * 100, 1)
    top_complaint_cat = df[df["Complain"] == 1]["PreferedOrderCat"].value_counts().idxmax()

    risk_alerts = [
        f"⚠️ {complainers_inactive} customers with complaints haven't reordered in 15+ days",
        f"🔴 New customers (tenure ≤3 months) churn at {new_churn_rate}% — highest risk segment",
        f"🟠 High-cashback customers (>$200) show {high_cb_churn}% churn rate",
        f"📦 '{top_complaint_cat}' category leads in complaint volume",
        f"⚡ Overall churn rate: {churn_rate}% across {total:,} customers",
    ]

    sample = df.sample(min(100, len(df)), random_state=42).reset_index(drop=True)
    def tier(row):
        score = row.get("CashbackAmount", 0) + row.get("OrderCount", 0) * 10
        if score > 250: return "Platinum"
        if score > 180: return "Gold"
        if score > 120: return "Silver"
        return "Bronze"
    loyalty_scatter = [
        {"id": i, "x": float(row["HourSpendOnApp"]), "y": float(row["OrderCount"]),
         "tier": tier(row), "cashback": float(row["CashbackAmount"])}
        for i, row in sample.iterrows()
    ]

    return {
        "overall_churn_rate": churn_rate, "avg_tenure": avg_tenure,
        "avg_satisfaction": avg_sat, "most_sold_category": top_cat,
        "total_customers": total, "at_risk_customers": churned,
        "churn_by_order_hike": churn_by_hike,
        "payment_distribution": payment_dist,
        "risk_alerts": risk_alerts,
        "loyalty_scatter": loyalty_scatter,
    }

def _static_analytics():
    np.random.seed(0)
    return {
        "overall_churn_rate": 16.84, "avg_tenure": 10.2, "avg_satisfaction": 3.07,
        "most_sold_category": "Mobile Phone", "total_customers": 5630, "at_risk_customers": 948,
        "churn_by_order_hike": [
            {"hike": "11-15%", "churned": 234, "retained": 1100},
            {"hike": "16-20%", "churned": 189, "retained": 980},
            {"hike": "21-25%", "churned": 142, "retained": 720},
            {"hike": "26-30%", "churned": 98,  "retained": 530},
            {"hike": ">30%",   "churned": 78,  "retained": 340},
        ],
        "payment_distribution": [
            {"mode": "Debit Card",      "value": 2240},
            {"mode": "UPI",             "value": 1510},
            {"mode": "Credit Card",     "value": 820},
            {"mode": "Cash on Delivery","value": 720},
            {"mode": "E-wallet",        "value": 340},
        ],
        "risk_alerts": [
            "⚠️ 48 customers with complaints haven't reordered in 15+ days",
            "🔴 Churn risk +12% among customers with tenure < 3 months",
            "🟠 High-value segment (Cashback > $200) showing 8% churn uptick",
            "📦 Mobile Phone category leads in complaint volume",
            "⚡ Overall churn rate: 16.84% across 5,630 customers",
        ],
        "loyalty_scatter": [
            {"id": i, "x": float(np.random.uniform(1, 5)), "y": float(np.random.randint(1, 20)),
             "tier": ["Bronze", "Silver", "Gold", "Platinum"][i % 4],
             "cashback": float(np.random.uniform(50, 300))}
            for i in range(80)
        ],
    }


# ── Marketing ────────────────────────────────

PRODUCT_CATEGORIES = ["Mobile Phone", "Laptop & Accessory", "Fashion", "Grocery", "Others", "Home Appliance"]

@app.get("/marketing/categories")
def get_categories(user=Depends(verify_token)):
    return {"categories": PRODUCT_CATEGORIES}

@app.post("/marketing/strategy")
def generate_strategy(req: MarketingStrategyRequest, user=Depends(verify_token)):
    # Full dataset context — same rich block used by chatbot
    dataset_context = build_dataset_context()

    # Extra: pull focused stats for this specific category
    category_focus = ""
    try:
        df = get_dataset()
        if df is not None:
            cat_df = df[df["PreferedOrderCat"] == req.category]
            if len(cat_df) > 0:
                cat_churn    = round(float(cat_df["Churn"].mean()) * 100, 1)
                cat_tenure   = round(float(cat_df["Tenure"].mean()), 1)
                cat_cb       = round(float(cat_df["CashbackAmount"].mean()), 1)
                cat_comp     = round(float(cat_df["Complain"].mean()) * 100, 1)
                cat_sat      = round(float(cat_df["SatisfactionScore"].mean()), 2)
                cat_orders   = round(float(cat_df["OrderCount"].mean()), 2)
                cat_inactive = int(((cat_df["Complain"] == 1) & (cat_df["DaySinceLastOrder"] > 15)).sum())
                category_focus = f"""
FOCUSED VIEW — {req.category.upper()} CATEGORY:
- Customers: {len(cat_df):,}
- Churn rate: {cat_churn}% (platform avg: {round(float(df["Churn"].mean())*100,1)}%)
- Avg tenure: {cat_tenure} months
- Avg cashback: ${cat_cb}
- Avg satisfaction: {cat_sat}/5
- Complaint rate: {cat_comp}%
- Avg orders: {cat_orders}
- Inactive complainers in this category: {cat_inactive}
"""
    except Exception:
        pass

    if not groq_client:
        return {
            "category": req.category,
            "strategy": f"""## 🎯 Retention Strategy for {req.category}
{category_focus or f'Customers in the {req.category} category are showing elevated churn risk.'}

**🎯 Re-engagement Campaign**
Target high-risk customers with personalized email sequences triggered by inactivity > 7 days.

**💰 Loyalty Multiplier**
Offer 2x loyalty points on {req.category} purchases for customers inactive 14+ days.

**🎁 Exclusive Bundle**
Create limited bundles combining top-selling {req.category} items at 15% off for at-risk segments.

**🔄 Win-Back Cashback**
Auto-trigger a $15 cashback voucher for churned customers (last purchase > 30 days).

*Add GROQ_API_KEY to backend/.env for real AI-generated strategies.*""",
            "ai_powered": False,
        }

    prompt = f"""You are ChurnGuard AI, the retention strategist for this e-commerce platform.
You have full access to the platform's real customer database shown below.

{dataset_context}

{category_focus}

Generate a detailed, data-driven retention strategy for the '{req.category}' category.
Always reference the EXACT numbers from the data above. Structure your response with these sections:

## 📊 Category Health Summary
Interpret the numbers — what story does the data tell about this category?

## 🎯 30-Day Retention Campaign
Specific steps with concrete targets based on the actual churn rate.

## 💰 Cashback & Discount Strategy
Exact cashback amounts and thresholds tied to the avg cashback data.

## 🏆 Loyalty Mechanic
A tiered tactic specific to this category's customer behaviour.

## 🔄 Win-Back Sequence
A 3-step plan for churned customers with exact timing.

## ⚡ Quick Wins This Week
3 actions the business owner can take immediately.

Be specific. Quote real numbers. Use markdown with emojis."""

    try:
        response = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            max_tokens=1024,
            temperature=0.7,
        )
        return {"category": req.category, "strategy": response.choices[0].message.content, "ai_powered": True}
    except Exception as e:
        return {
            "category": req.category,
            "strategy": f"⚠️ AI service error: {str(e)[:200]}\n\n{category_focus}",
            "ai_powered": False,
        }


# ── Chatbot ──────────────────────────────────

@app.post("/chat")
def chat(req: ChatRequest, user=Depends(verify_token)):
    if not groq_client:
        return {
            "response": (
                "I'm in **demo mode** — no Groq API key configured.\n\n"
                "To enable real AI:\n"
                "1. Get a free key at [console.groq.com](https://console.groq.com)\n"
                "2. Add `GROQ_API_KEY=your_key` to `backend/.env`\n"
                "3. Restart the backend"
            ),
            "ai_powered": False,
        }

    # Inject the full dataset into every single chat call
    dataset_context = build_dataset_context()

    system_prompt = f"""You are ChurnGuard AI, the built-in AI analyst and retention strategist for this e-commerce platform.
You have DIRECT ACCESS to the platform's complete customer database. The full statistics are provided below.
When asked about the dataset, statistics, numbers, segments, or any data question — answer using ONLY the exact numbers below. Never say you don't have access to the data.

{dataset_context}

YOUR BEHAVIOUR:
- Always answer data questions with the exact numbers from the statistics above
- When asked "what is the churn rate" → give the exact figure from the data
- When asked about a category, segment, payment method, or demographic → find it in the data and report it
- For strategy questions → connect your advice to the actual numbers
- Be detailed and thorough: use headers, bullet points, bold text, and emojis
- For data questions give a complete breakdown, not just one number
- Always end with a 💡 Quick Win — one action the owner can take today based on the data"""

    messages = [{"role": "system", "content": system_prompt}]
    for msg in (req.history or [])[-6:]:
        if msg.get("role") in ("user", "assistant"):
            messages.append({"role": msg["role"], "content": msg["content"]})
    messages.append({"role": "user", "content": req.message})

    try:
        response = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            max_tokens=1024,
            temperature=0.5,
        )
        return {"response": response.choices[0].message.content, "ai_powered": True}
    except Exception as e:
        return {
            "response": (
                f"⚠️ AI service error: {str(e)[:200]}\n\n"
                "Please check your `GROQ_API_KEY` in `backend/.env` and restart the server."
            ),
            "ai_powered": False,
        }


# ── Reports ──────────────────────────────────

@app.get("/reports/summary")
def get_report_summary(user=Depends(verify_token)):
    df = get_dataset()
    if df is None:
        return _static_report()

    total      = len(df)
    churned    = int(df["Churn"].sum())
    retained   = total - churned
    churn_rate = round(churned / total * 100, 2)
    avg_tenure = round(float(df["Tenure"].mean()), 1)
    avg_sat    = round(float(df["SatisfactionScore"].mean()), 2)
    avg_cb     = round(float(df["CashbackAmount"].mean()), 1)

    cat_churn  = df.groupby("PreferedOrderCat")["Churn"].mean().sort_values(ascending=False)
    worst_cat  = cat_churn.idxmax()
    best_cat   = cat_churn.idxmin()
    worst_rate = round(float(cat_churn.max()) * 100, 1)
    best_rate  = round(float(cat_churn.min()) * 100, 1)

    new_churn     = round(float(df[df["Tenure"] <= 3]["Churn"].mean()) * 100, 1)
    vet_churn     = round(float(df[df["Tenure"] > 12]["Churn"].mean()) * 100, 1)
    comp_churn    = round(float(df[df["Complain"] == 1]["Churn"].mean()) * 100, 1)
    no_comp_churn = round(float(df[df["Complain"] == 0]["Churn"].mean()) * 100, 1)
    low_sat_churn = round(float(df[df["SatisfactionScore"] <= 2]["Churn"].mean()) * 100, 1)
    high_sat_churn = round(float(df[df["SatisfactionScore"] >= 4]["Churn"].mean()) * 100, 1)

    top_pay     = df["PreferredPaymentMode"].value_counts().idxmax()
    top_pay_pct = round(df["PreferredPaymentMode"].value_counts(normalize=True).max() * 100, 1)

    return {
        "generated_at": pd.Timestamp.now().strftime("%Y-%m-%d %H:%M"),
        "kpis": {
            "total_customers": total, "churned": churned, "retained": retained,
            "churn_rate_pct": churn_rate, "avg_tenure_months": avg_tenure,
            "avg_satisfaction": avg_sat, "avg_cashback_usd": avg_cb,
        },
        "sections": [
            {
                "title": "📊 Overall Platform Health",
                "content": (
                    f"The platform currently serves {total:,} customers, of whom {churned:,} ({churn_rate}%) "
                    f"have churned. The average customer has been with the platform for {avg_tenure} months, "
                    f"with an average satisfaction score of {avg_sat}/5 and an average monthly cashback of "
                    f"${avg_cb}. Retention stands at {round(retained/total*100,1)}%."
                )
            },
            {
                "title": "🔴 High-Risk Segments",
                "content": (
                    f"New customers (tenure ≤3 months) churn at {new_churn}%, versus {vet_churn}% for veterans. "
                    f"Customers who filed a complaint churn at {comp_churn}%, versus {no_comp_churn}% for non-complainers."
                )
            },
            {
                "title": "🛍️ Category Performance",
                "content": (
                    f"'{worst_cat}' has the highest churn at {worst_rate}%. "
                    f"'{best_cat}' is the most loyal with {best_rate}% churn."
                )
            },
            {
                "title": "😊 Satisfaction & Cashback Impact",
                "content": (
                    f"Satisfaction ≤2 → {low_sat_churn}% churn. Satisfaction ≥4 → {high_sat_churn}% churn. "
                    f"Average cashback is ${avg_cb}/month."
                )
            },
            {
                "title": "💳 Payment & Strategic Recommendations",
                "content": (
                    f"{top_pay} is used by {top_pay_pct}% of customers. "
                    f"Recommended: onboarding nurture for new customers, 24h complaint SLA, "
                    f"category promotions for '{worst_cat}', cashback multipliers for at-risk segments."
                )
            },
        ]
    }

def _static_report():
    return {
        "generated_at": pd.Timestamp.now().strftime("%Y-%m-%d %H:%M"),
        "kpis": {"total_customers": 5630, "churned": 948, "retained": 4682,
                 "churn_rate_pct": 16.84, "avg_tenure_months": 10.2,
                 "avg_satisfaction": 3.07, "avg_cashback_usd": 177.1},
        "sections": [
            {"title": "📊 Overall Platform Health",
             "content": "The platform serves 5,630 customers with a 16.84% churn rate."},
            {"title": "🔴 High-Risk Segments",
             "content": "New customers and complainers are highest risk."},
            {"title": "🛍️ Category Performance",
             "content": "Mobile Phone and Fashion show highest churn. Grocery is most loyal."},
            {"title": "😊 Satisfaction & Cashback Impact",
             "content": "Low satisfaction strongly correlates with churn."},
            {"title": "💳 Payment & Strategic Recommendations",
             "content": "Debit Card and UPI dominate. Four-pronged retention strategy recommended."},
        ]
    }


@app.get("/reports/high-risk")
def get_high_risk(user=Depends(verify_token)):
    df = get_dataset()
    if df is None or model is None:
        np.random.seed(42)
        customers = []
        for i in range(25):
            proba = round(float(np.random.uniform(0.65, 0.97)), 2)
            customers.append({
                "id": f"CG-{10000+i}", "tenure": int(np.random.randint(1, 8)),
                "satisfaction": int(np.random.randint(1, 3)),
                "complain": int(np.random.choice([0, 1], p=[0.3, 0.7])),
                "cashback": round(float(np.random.uniform(80, 160)), 1),
                "churn_probability": proba,
                "risk_level": "High" if proba >= 0.75 else "Medium",
                "category": np.random.choice(PRODUCT_CATEGORIES),
                "last_order_days": int(np.random.randint(10, 45)),
            })
        return {"customers": sorted(customers, key=lambda x: -x["churn_probability"])}

    mask   = ((df["Complain"] == 1) | (df["SatisfactionScore"] <= 2) | (df["Tenure"] <= 3))
    sample = df[mask].sample(min(50, mask.sum()), random_state=42)
    results = []
    for i, (_, row) in enumerate(sample.iterrows()):
        try:
            cust = CustomerFeatures(
                tenure=float(row["Tenure"]), warehouse_to_home=float(row["WarehouseToHome"]),
                satisfaction_score=int(row["SatisfactionScore"]), complain=int(row["Complain"]),
                cashback_amount=float(row["CashbackAmount"]),
                order_amount_hike_from_last_year=float(row["OrderAmountHikeFromlastYear"]),
                coupon_used=float(row["CouponUsed"]), order_count=float(row["OrderCount"]),
                day_since_last_order=float(row["DaySinceLastOrder"]),
                hour_spend_on_app=float(row["HourSpendOnApp"]),
                city_tier=int(row["CityTier"]),
                number_of_device_registered=int(row["NumberOfDeviceRegistered"]),
                number_of_address=int(row["NumberOfAddress"]),
                preferred_login_device=str(row["PreferredLoginDevice"]),
                preferred_payment_mode=str(row["PreferredPaymentMode"]),
                gender=str(row["Gender"]),
                prefered_order_cat=str(row["PreferedOrderCat"]),
                marital_status=str(row["MaritalStatus"]),
            )
            pred = predict_churn(build_dataframe(cust))
            results.append({
                "id": f"CG-{10000+i}", "tenure": int(row["Tenure"]),
                "satisfaction": int(row["SatisfactionScore"]), "complain": int(row["Complain"]),
                "cashback": round(float(row["CashbackAmount"]), 1),
                "churn_probability": pred["churn_probability"], "risk_level": pred["risk_level"],
                "category": str(row["PreferedOrderCat"]), "last_order_days": int(row["DaySinceLastOrder"]),
            })
        except Exception:
            pass
    return {"customers": sorted(results, key=lambda x: -x["churn_probability"])[:25]}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
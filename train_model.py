"""
ChurnGuard AI — Model Training Script
======================================
Mirrors the exact preprocessing pipeline from the Jupyter notebook:
  1. Load E_Commerce_Dataset.xlsx (sheet: E Comm)
  2. Clean + impute + deduplicate
  3. Outlier capping (IQR Winsorization)
  4. Feature engineering (Tenure_bin, Is_New_Customer, Engagement_Score)
  5. One-Hot Encoding (nominal cols)
  6. StandardScaler on numeric cols
  7. SMOTE for class balance
  8. Train best model (LightGBM, as determined by notebook)
  9. Save: churn_model.pkl, scaler.pkl, feature_columns.pkl

Run this once, then drop the .pkl files into backend/model/

Usage:
    pip install -r train_requirements.txt
    python train_model.py
"""

import warnings
warnings.filterwarnings("ignore")

import numpy as np
import pandas as pd
import joblib
import os
from pathlib import Path

from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score, f1_score, roc_auc_score,
    recall_score, precision_score, classification_report,
)
from imblearn.over_sampling import SMOTE
from lightgbm import LGBMClassifier

# ─────────────────────────────────────────────────────────────────────────────
# CONFIG
# ─────────────────────────────────────────────────────────────────────────────
DATA_PATH   = "E_Commerce_Dataset.xlsx"
SHEET_NAME  = "E Comm"
OUTPUT_DIR  = Path("model")
OUTPUT_DIR.mkdir(exist_ok=True)

MODEL_PATH    = OUTPUT_DIR / "churn_model.pkl"
SCALER_PATH   = OUTPUT_DIR / "scaler.pkl"
COLUMNS_PATH  = OUTPUT_DIR / "feature_columns.pkl"

NUM_COLS_PURE = [
    "Tenure", "WarehouseToHome", "NumberOfAddress",
    "OrderAmountHikeFromlastYear", "CouponUsed", "OrderCount",
    "DaySinceLastOrder", "CashbackAmount", "HourSpendOnApp",
]

NOMINAL_COLS = [
    "PreferredLoginDevice", "PreferredPaymentMode",
    "Gender", "PreferedOrderCat", "MaritalStatus",
]

# ─────────────────────────────────────────────────────────────────────────────
# STEP 1 — LOAD DATA
# ─────────────────────────────────────────────────────────────────────────────
print("=" * 60)
print("STEP 1 — Loading dataset")
print("=" * 60)

if not os.path.exists(DATA_PATH):
    raise FileNotFoundError(
        f"\n❌ '{DATA_PATH}' not found!\n"
        f"   Place E_Commerce_Dataset.xlsx in the same folder as this script.\n"
    )

df = pd.read_excel(DATA_PATH, sheet_name=SHEET_NAME)
print(f"✅ Loaded: {df.shape[0]} rows × {df.shape[1]} columns")
df.drop(columns=["CustomerID"], inplace=True)

# ─────────────────────────────────────────────────────────────────────────────
# STEP 2 — CLEAN CATEGORICAL VALUES (same fixes as notebook EDA)
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 2 — Cleaning categorical values")

df["PreferredLoginDevice"] = df["PreferredLoginDevice"].replace(
    ["Mobile Phone", "Phone"], "Phone"
)
df["PreferedOrderCat"] = df["PreferedOrderCat"].replace(
    ["Mobile Phone", "Mobile"], "Phone"
)
df["PreferredPaymentMode"] = df["PreferredPaymentMode"].replace(
    {"CC": "Credit Card", "COD": "Cash on Delivery"}
)
print("✅ Category values unified")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 3 — MISSING VALUE IMPUTATION (median, same as notebook)
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 3 — Median imputation for missing values")

cols_to_impute = [
    "Tenure", "WarehouseToHome", "HourSpendOnApp",
    "OrderAmountHikeFromlastYear", "CouponUsed",
    "OrderCount", "DaySinceLastOrder",
]

for col in cols_to_impute:
    if col in df.columns and df[col].isnull().any():
        median_val = df[col].median()
        df[col] = df[col].fillna(median_val)
        print(f"  {col:<35} → filled with median = {median_val:.2f}")

print(f"✅ Missing values remaining: {df.isnull().sum().sum()}")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 4 — DROP DUPLICATES
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 4 — Removing duplicates")
before = len(df)
df.drop_duplicates(inplace=True)
print(f"✅ Dropped {before - len(df)} duplicate rows → {len(df)} rows remain")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 5 — OUTLIER CAPPING (IQR Winsorization, same as notebook)
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 5 — Outlier capping (IQR Winsorization)")

def cap_outliers(df, col):
    Q1 = df[col].quantile(0.25)
    Q3 = df[col].quantile(0.75)
    IQR = Q3 - Q1
    lower = Q1 - 1.5 * IQR
    upper = Q3 + 1.5 * IQR
    df[col] = df[col].clip(lower=lower, upper=upper)
    return df

for col in NUM_COLS_PURE:
    if col in df.columns:
        df = cap_outliers(df, col)

print("✅ Outliers capped for all numerical features")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 6 — FEATURE ENGINEERING (same 3 features as notebook)
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 6 — Feature engineering")

df_fe = df.copy()

# 1. Tenure risk tier (ordinal: 0–4)
df_fe["Tenure_bin"] = pd.cut(
    df_fe["Tenure"],
    bins=[-1, 3, 6, 12, 24, 200],
    labels=[0, 1, 2, 3, 4],
).astype(float).fillna(-1).astype(int)

# 2. New customer binary flag
df_fe["Is_New_Customer"] = (df_fe["Tenure"] <= 3).astype(int)

# 3. Engagement score
df_fe["Engagement_Score"] = (
    df_fe["CouponUsed"] / (df_fe["OrderCount"] + 1)
) / (df_fe["DaySinceLastOrder"] + 1)

print("✅ Added: Tenure_bin, Is_New_Customer, Engagement_Score")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 7 — ONE-HOT ENCODING (same nominal_cols as notebook)
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 7 — One-Hot Encoding nominal features")

df_encoded = pd.get_dummies(df_fe, columns=NOMINAL_COLS, drop_first=False)
print(f"✅ Shape after encoding: {df_encoded.shape}")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 8 — TRAIN / TEST SPLIT
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 8 — Train/test split (80/20 stratified)")

X = df_encoded.drop("Churn", axis=1)
y = df_encoded["Churn"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
print(f"✅ Train: {X_train.shape[0]} samples | Test: {X_test.shape[0]} samples")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 9 — STANDARD SCALING (numerical cols only, same as notebook)
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 9 — StandardScaler on numerical features")

num_feat_cols = [col for col in NUM_COLS_PURE if col in X_train.columns]

scaler = StandardScaler()
X_train[num_feat_cols] = scaler.fit_transform(X_train[num_feat_cols])
X_test[num_feat_cols]  = scaler.transform(X_test[num_feat_cols])

print(f"✅ Scaled {len(num_feat_cols)} numerical features")

# Save scaler for use during API prediction
joblib.dump(scaler, SCALER_PATH)
print(f"💾 Scaler saved → {SCALER_PATH}")

# Save column order so API can align features exactly
joblib.dump(list(X_train.columns), COLUMNS_PATH)
print(f"💾 Feature columns saved → {COLUMNS_PATH}")
print(f"   Total features: {len(X_train.columns)}")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 10 — SMOTE (on training set only, same as notebook)
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 10 — SMOTE class balancing")

print(f"  Before → Retained: {(y_train==0).sum()} | Churned: {(y_train==1).sum()}")

smote = SMOTE(random_state=42, k_neighbors=5)
X_train_smote, y_train_smote = smote.fit_resample(X_train, y_train)

print(f"  After  → Retained: {(y_train_smote==0).sum()} | Churned: {(y_train_smote==1).sum()}")
print("✅ SMOTE complete")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 11 — TRAIN LIGHTGBM (best model per notebook)
# Using best params found by RandomizedSearchCV in the notebook
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 11 — Training LightGBM (best model from notebook)")

model = LGBMClassifier(
    n_estimators=300,
    max_depth=8,
    learning_rate=0.05,
    num_leaves=63,
    min_child_samples=20,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=42,
    n_jobs=-1,
    verbose=-1,
)

model.fit(X_train_smote, y_train_smote)
print("✅ Model trained")

# ─────────────────────────────────────────────────────────────────────────────
# STEP 12 — EVALUATE ON TEST SET
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 12 — Evaluation on test set")

y_pred      = model.predict(X_test)
y_pred_prob = model.predict_proba(X_test)[:, 1]

print(f"\n{'='*50}")
print(f"  Accuracy:   {accuracy_score(y_test, y_pred):.4f}")
print(f"  Precision:  {precision_score(y_test, y_pred):.4f}")
print(f"  Recall:     {recall_score(y_test, y_pred):.4f}")
print(f"  F1-Score:   {f1_score(y_test, y_pred):.4f}")
print(f"  ROC-AUC:    {roc_auc_score(y_test, y_pred_prob):.4f}")
print(f"{'='*50}")
print("\nClassification Report:")
print(classification_report(y_test, y_pred, target_names=["Retained", "Churned"]))

# ─────────────────────────────────────────────────────────────────────────────
# STEP 13 — SAVE MODEL
# ─────────────────────────────────────────────────────────────────────────────
print("\nSTEP 13 — Saving model")

joblib.dump(model, MODEL_PATH)
print(f"✅ Model saved → {MODEL_PATH}")

# ─────────────────────────────────────────────────────────────────────────────
# SUMMARY
# ─────────────────────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print("✅ ALL DONE! Files saved:")
print(f"   📦 {MODEL_PATH}     ← Load in FastAPI backend")
print(f"   📦 {SCALER_PATH}    ← Load in FastAPI backend")
print(f"   📦 {COLUMNS_PATH}   ← Load in FastAPI backend")
print("\nNext step: Copy all 3 files to your backend/model/ folder.")
print("=" * 60)

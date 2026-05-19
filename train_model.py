"""
Healthcare Heart Disease Prediction - Model Training Script
Generates synthetic training data and trains a Random Forest Classifier.
Saves the trained model and scaler to model/ directory.
"""

import os
import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import (
    accuracy_score, roc_auc_score, classification_report, confusion_matrix
)
from sklearn.pipeline import Pipeline

# ── reproducibility ───────────────────────────────────────────────────────────
SEED = 42
np.random.seed(SEED)

# ── directory setup ───────────────────────────────────────────────────────────
os.makedirs("model", exist_ok=True)

# ── synthetic dataset generation ──────────────────────────────────────────────
def generate_dataset(n_samples: int = 2000) -> pd.DataFrame:
    """Generate a realistic synthetic heart disease dataset."""
    age         = np.random.randint(28, 78, n_samples)
    sex         = np.random.randint(0, 2, n_samples)          # 0=F, 1=M
    cp          = np.random.randint(0, 4, n_samples)          # chest pain type
    trestbps    = np.random.randint(90, 200, n_samples)       # resting BP
    chol        = np.random.randint(130, 570, n_samples)      # serum cholesterol
    fbs         = (np.random.rand(n_samples) > 0.85).astype(int)  # fasting BS>120
    restecg     = np.random.randint(0, 3, n_samples)
    thalach     = np.random.randint(70, 202, n_samples)       # max heart rate
    exang       = (np.random.rand(n_samples) > 0.68).astype(int)
    oldpeak     = np.round(np.random.uniform(0, 6.2, n_samples), 1)
    slope       = np.random.randint(0, 3, n_samples)
    ca          = np.random.randint(0, 5, n_samples)
    thal        = np.random.choice([1, 2, 3], n_samples, p=[0.06, 0.55, 0.39])

    # Approximate realistic risk function
    risk_score = (
        0.04 * age
        + 0.3  * sex
        + 0.25 * cp
        + 0.01 * (trestbps - 120)
        + 0.005 * (chol - 200)
        + 0.3  * fbs
        - 0.02 * (thalach - 150)
        + 0.4  * exang
        + 0.3  * oldpeak
        + 0.2  * ca
        + 0.15 * (thal == 3).astype(int)
        + np.random.normal(0, 0.5, n_samples)
    )
    target = (risk_score > np.median(risk_score)).astype(int)

    return pd.DataFrame({
        "age": age, "sex": sex, "cp": cp, "trestbps": trestbps,
        "chol": chol, "fbs": fbs, "restecg": restecg, "thalach": thalach,
        "exang": exang, "oldpeak": oldpeak, "slope": slope, "ca": ca,
        "thal": thal, "target": target,
    })


# ── main training ─────────────────────────────────────────────────────────────
print("=" * 60)
print("  Healthcare Heart Disease Prediction — Model Training")
print("=" * 60)

df = generate_dataset(n_samples=2000)
print(f"\n✓ Dataset generated: {len(df)} samples, {df.shape[1]-1} features")
print(f"  Disease prevalence: {df['target'].mean()*100:.1f}%")

feature_cols = [c for c in df.columns if c != "target"]
X = df[feature_cols].values
y = df["target"].values

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=SEED, stratify=y
)
print(f"  Train: {len(X_train)} | Test: {len(X_test)}")

# Pipeline: scaler + Random Forest
pipeline = Pipeline([
    ("scaler", StandardScaler()),
    ("clf",    RandomForestClassifier(
        n_estimators=300,
        max_depth=8,
        min_samples_split=4,
        class_weight="balanced",
        random_state=SEED,
        n_jobs=-1,
    )),
])

print("\n⏳ Training Random Forest …")
pipeline.fit(X_train, y_train)

# ── evaluation ────────────────────────────────────────────────────────────────
y_pred  = pipeline.predict(X_test)
y_proba = pipeline.predict_proba(X_test)[:, 1]

acc     = accuracy_score(y_test, y_pred)
roc_auc = roc_auc_score(y_test, y_proba)
cv_scores = cross_val_score(pipeline, X, y, cv=5, scoring="roc_auc")

print("\n── Evaluation Results ──────────────────────────────────")
print(f"  Accuracy : {acc*100:.2f}%")
print(f"  ROC-AUC  : {roc_auc:.4f}")
print(f"  CV AUC   : {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")
print("\n── Classification Report ───────────────────────────────")
print(classification_report(y_test, y_pred, target_names=["No Disease", "Disease"]))

# ── feature importance ────────────────────────────────────────────────────────
importances = pipeline.named_steps["clf"].feature_importances_
feat_imp = sorted(zip(feature_cols, importances), key=lambda x: -x[1])
print("── Top Feature Importances ─────────────────────────────")
for feat, imp in feat_imp[:8]:
    bar = "█" * int(imp * 40)
    print(f"  {feat:<12} {bar} {imp:.4f}")

# ── save artifacts ────────────────────────────────────────────────────────────
joblib.dump(pipeline,     "model/heart_model.pkl")
joblib.dump(feature_cols, "model/feature_cols.pkl")

print("\n✓ Model saved  →  model/heart_model.pkl")
print("✓ Features saved → model/feature_cols.pkl")
print("\n" + "=" * 60)
print("  Training complete! Run `python app.py` to start the server.")
print("=" * 60 + "\n")

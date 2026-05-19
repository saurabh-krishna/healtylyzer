"""
Healthcare Heart Disease Prediction — Flask Backend
Serves the frontend and exposes a /predict REST endpoint.
"""

import os
import joblib
import numpy as np
from flask import Flask, render_template, request, jsonify

# ── app setup ─────────────────────────────────────────────────────────────────
app = Flask(__name__)

# ── load model at startup ─────────────────────────────────────────────────────
MODEL_PATH   = os.path.join("model", "heart_model.pkl")
FEATURES_PATH = os.path.join("model", "feature_cols.pkl")

if not os.path.exists(MODEL_PATH):
    raise FileNotFoundError(
        "Model not found. Run `python train_model.py` first."
    )

pipeline     = joblib.load(MODEL_PATH)
feature_cols = joblib.load(FEATURES_PATH)
print(f"✓ Model loaded from {MODEL_PATH}")

# ── risk level helper ─────────────────────────────────────────────────────────
def risk_level(prob: float) -> dict:
    if prob < 0.30:
        return {"label": "Low Risk",      "color": "#15803d", "icon": "•"}
    elif prob < 0.60:
        return {"label": "Moderate Risk", "color": "#b45309", "icon": "•"}
    else:
        return {"label": "High Risk",     "color": "#b91c1c", "icon": "•"}


# ── routes ────────────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/health")
def health():
    return jsonify({"status": "ok", "model": "heart_disease_rf_v1"})


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json(force=True)

        # Build feature vector in correct order
        features = []
        for col in feature_cols:
            val = data.get(col)
            if val is None:
                return jsonify({"error": f"Missing field: {col}"}), 400
            features.append(float(val))

        X = np.array(features).reshape(1, -1)

        pred_class = int(pipeline.predict(X)[0])
        pred_proba = float(pipeline.predict_proba(X)[0][1])

        risk = risk_level(pred_proba)

        # Individual feature importance contribution (approximate)
        clf          = pipeline.named_steps["clf"]
        importances  = clf.feature_importances_
        top_features = sorted(
            zip(feature_cols, importances), key=lambda x: -x[1]
        )[:5]

        return jsonify({
            "prediction":   pred_class,
            "probability":  round(pred_proba * 100, 1),
            "risk_label":   risk["label"],
            "risk_color":   risk["color"],
            "risk_icon":    risk["icon"],
            "top_features": [
                {"name": f, "importance": round(i * 100, 1)}
                for f, i in top_features
            ],
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── entry point ───────────────────────────────────────────────────────────────
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)

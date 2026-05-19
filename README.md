<div align="center">

<img src="https://readme-typing-svg.demolab.com?font=Outfit&weight=800&size=36&pause=1000&color=6366F1&center=true&vCenter=true&width=700&lines=CardioSense+AI;Heart+Disease+Risk+Predictor;Powered+by+Machine+Learning" alt="CardioSense AI — Heart Disease Risk Predictor" />

<br/>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Flask-3.0-000000?style=for-the-badge&logo=flask&logoColor=white" />
  <img src="https://img.shields.io/badge/scikit--learn-1.4-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white" />
  <img src="https://img.shields.io/badge/Pandas-2.2-150458?style=for-the-badge&logo=pandas&logoColor=white" />
  <img src="https://img.shields.io/badge/Joblib-Persistence-8B5CF6?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Render-Deployed-46E3B7?style=for-the-badge&logo=render&logoColor=white" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Accuracy-89%25-22c55e?style=for-the-badge" />
  <img src="https://img.shields.io/badge/ROC--AUC-0.96-6366f1?style=for-the-badge" />
  <img src="https://img.shields.io/badge/CV--AUC-0.947-a78bfa?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Inference-<50ms-f59e0b?style=for-the-badge" />
</p>

<br/>

<p align="center">
  An AI-powered cardiovascular risk assessment web app — enter 13 patient vitals,<br/>
  get an instant prediction with confidence scores, risk tiers, and clinical recommendations.
</p>

<br/>

</div>

---

## ✨ Features

- 🔬 **Random Forest Classifier** trained on 2,000 synthetic clinical records with 13 diagnostic features
- 📊 **Real-time REST API** — `/predict` endpoint with sub-50ms inference time
- 🎨 **Premium dark glassmorphism UI** — animated SVG risk gauge, animated background orbs, smooth micro-animations
- 💡 **Explainable AI** — top 5 risk drivers shown as animated importance bars on every prediction
- 🏥 **Clinical recommendations** — contextual advice for Low / Moderate / High risk tiers
- 🔒 **Input validation** — real-time frontend validation with visual error highlighting
- 🚀 **Deployment-ready** — Gunicorn + `render.yaml` for one-click cloud deploy

---

## 🖥️ How It Works

```
Patient Data Input          Flask REST API          ML Pipeline            Results
┌─────────────────┐        ┌──────────────┐        ┌────────────────┐     ┌──────────────────┐
│  13 clinical    │  JSON  │  POST        │  numpy │ StandardScaler │     │ Risk % + Badge   │
│  vitals form    │ ──────▶│  /predict    │ ──────▶│ + RandomForest │────▶│ Animated Gauge   │
│  (HTML/JS UI)   │        │  (app.py)    │        │ (heart_model)  │     │ Feature Bars     │
└─────────────────┘        └──────────────┘        └────────────────┘     │ Recommendation   │
                                                    Saved via Joblib       └──────────────────┘
```

---

## 🧠 Model Performance

| Metric | Score |
|---|---|
| **Accuracy** | 89.00% |
| **ROC-AUC** | 0.9594 |
| **Cross-Val AUC (5-fold)** | 0.947 ± 0.013 |
| **Precision — No Disease** | 0.91 |
| **Precision — Disease** | 0.88 |
| **Recall — Disease** | 0.91 |
| **F1-Score** | 0.89 |
| **Training Samples** | 1,600 |
| **Test Samples** | 400 |

### Top Predictive Features
```
thalach   (Max Heart Rate)  ██████████  26.7%
chol      (Cholesterol)     ████████    20.8%
oldpeak   (ST Depression)   ██████      15.2%
age                         █████       14.0%
trestbps  (Resting BP)      ███          7.7%
ca        (Major Vessels)   █            4.4%
cp        (Chest Pain)      █            3.7%
```

---

## 🏗️ Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| **Machine Learning** | Python, scikit-learn | Model training, evaluation, prediction |
| **Data Processing** | Pandas, NumPy | Data manipulation and preprocessing |
| **Backend Framework** | Flask (Python) | Web server and REST API endpoints |
| **Frontend** | HTML5, CSS3, JavaScript | User interface and interaction |
| **Model Persistence** | Joblib | Saving and loading trained model |
| **Version Control** | GitHub | Code management and collaboration |
| **Deployment** | Render.com + Gunicorn | Cloud hosting and WSGI server |

---

## 📁 Project Structure

```
cardiosenseAI/
├── README.md                   # ← You are here
└── healthcare/
    ├── app.py                  # Flask backend — serves UI + /predict REST API
    ├── train_model.py          # Model training, evaluation + Joblib save
    ├── requirements.txt        # Python dependencies
    ├── render.yaml             # Render.com deployment config
    ├── README.md               # Subfolder README
    ├── model/
    │   ├── heart_model.pkl     # Trained RandomForest pipeline (scaler + clf)
    │   └── feature_cols.pkl    # Ordered feature column names
    ├── templates/
    │   └── index.html          # Main UI — dark glassmorphism, single-page
    └── static/
        ├── style.css           # Dark theme, animated orbs, gauge, form styles
        └── script.js           # AJAX predict, animated SVG gauge, validation
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- pip3

### 1. Clone the repository
```bash
git clone https://github.com/saurabh-krishna/cardiosenseAI.git
cd cardiosenseAI/healthcare
```

### 2. Install dependencies
```bash
pip3 install -r requirements.txt
```

### 3. Train the model
```bash
python3 train_model.py
```
This generates a 2,000-sample synthetic clinical dataset, trains the Random Forest classifier with a `StandardScaler` pipeline, evaluates it, prints metrics, and saves `model/heart_model.pkl` and `model/feature_cols.pkl` via Joblib.

### 4. Start the server
```bash
PORT=8080 python3 app.py
```

### 5. Open in browser
```
http://127.0.0.1:8080
```

> **macOS Note:** Port 5000 may be occupied by AirPlay Receiver. Use `PORT=8080` or any available port.

---

## 🔌 API Reference

### `POST /predict`
Accepts a JSON body with 13 patient features and returns a risk prediction.

**Request:**
```http
POST /predict
Content-Type: application/json
```

```json
{
  "age": 58,
  "sex": 1,
  "cp": 2,
  "trestbps": 145,
  "chol": 280,
  "fbs": 0,
  "restecg": 1,
  "thalach": 140,
  "exang": 1,
  "oldpeak": 2.3,
  "slope": 2,
  "ca": 1,
  "thal": 3
}
```

**Response:**
```json
{
  "prediction": 1,
  "probability": 78.4,
  "risk_label": "High Risk",
  "risk_color": "#b91c1c",
  "risk_icon": "•",
  "top_features": [
    { "name": "thalach",  "importance": 26.7 },
    { "name": "chol",     "importance": 20.8 },
    { "name": "oldpeak",  "importance": 15.2 },
    { "name": "age",      "importance": 14.0 },
    { "name": "trestbps", "importance": 7.7  }
  ]
}
```

**Risk Thresholds:**

| Probability | Label | Color |
|---|---|---|
| < 30% | Low Risk | `#15803d` (green) |
| 30–60% | Moderate Risk | `#b45309` (amber) |
| > 60% | High Risk | `#b91c1c` (red) |

---

### `GET /health`
Health check endpoint.

```json
{ "status": "ok", "model": "heart_disease_rf_v1" }
```

---

## 📋 Input Features

| Feature | Description | Type | Range |
|---|---|---|---|
| `age` | Patient age | Integer | 18–100 years |
| `sex` | Biological sex | Binary | 0 = Female, 1 = Male |
| `cp` | Chest pain type | Categorical | 0 = Typical Angina, 1 = Atypical, 2 = Non-Anginal, 3 = Asymptomatic |
| `trestbps` | Resting blood pressure | Integer | 80–220 mmHg |
| `chol` | Serum cholesterol | Integer | 100–600 mg/dL |
| `fbs` | Fasting blood sugar > 120 mg/dL | Binary | 0 = No, 1 = Yes |
| `restecg` | Resting ECG results | Categorical | 0 = Normal, 1 = ST-T Abnormality, 2 = LV Hypertrophy |
| `thalach` | Maximum heart rate achieved | Integer | 60–210 bpm |
| `exang` | Exercise induced angina | Binary | 0 = No, 1 = Yes |
| `oldpeak` | ST depression (exercise vs. rest) | Float | 0.0–6.2 |
| `slope` | Slope of peak exercise ST segment | Categorical | 0 = Upsloping, 1 = Flat, 2 = Downsloping |
| `ca` | Number of major vessels (fluoroscopy) | Integer | 0–4 |
| `thal` | Thalassemia type | Categorical | 1 = Fixed Defect, 2 = Normal, 3 = Reversible Defect |

---

## ☁️ Deploy to Render.com

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → **New Web Service** → connect your repo
3. Set **Root Directory** to `healthcare`
4. Render auto-detects `render.yaml` and runs:
   - **Build:** `pip install -r requirements.txt && python train_model.py`
   - **Start:** `gunicorn app:app`

---

## 🗂️ Branch Structure

| Branch | Purpose |
|---|---|
| `main` | Stable production code |
| `frontend` | Active development — UI + backend features |

---

## ⚠️ Disclaimer

This application is for **educational and informational purposes only**. It uses synthetically generated data and is **not** trained on real patient records. It is **not** a substitute for professional medical diagnosis, advice, or treatment. Always consult a qualified healthcare provider for any medical decisions.

---

## 👨‍💻 Author

**Saurabh Krishna**
- GitHub: [@saurabh-krishna](https://github.com/saurabh-krishna)

---

<div align="center">
  <p>Made with ❤️ and Python</p>
  <p><em>CardioSense AI — Healthcare v1.0</em></p>
</div>

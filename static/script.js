/* ── CardioSense AI — Frontend Logic ───────────────────────── */

const SAMPLE_DATA = {
  age: 58, sex: 1, cp: 2, trestbps: 145, chol: 280,
  fbs: 0, restecg: 1, thalach: 140, exang: 1,
  oldpeak: 2.3, slope: 2, ca: 1, thal: 3,
};

const RECOMMENDATIONS = {
  low:      "✅ Low cardiovascular risk detected. Maintain a healthy lifestyle with regular exercise, balanced diet, and routine annual check-ups.",
  moderate: "⚠️ Moderate risk detected. Consult a cardiologist for further evaluation. Consider lifestyle modifications including diet and stress management.",
  high:     "🚨 High cardiovascular risk detected. Immediate consultation with a cardiologist is strongly recommended. Further diagnostic tests (ECG, stress test) may be required.",
};

// ── DOM refs ─────────────────────────────────────────────────
const form           = document.getElementById("predict-form");
const predictBtn     = document.getElementById("predict-btn");
const btnText        = predictBtn.querySelector(".btn-text");
const btnSpinner     = document.getElementById("btn-spinner");
const fillSampleBtn  = document.getElementById("fill-sample-btn");

const idleState      = document.getElementById("idle-state");
const resultState    = document.getElementById("result-state");
const errorState     = document.getElementById("error-state");
const errorMsg       = document.getElementById("error-msg");

const gaugeFill      = document.getElementById("gauge-fill");
const gaugePercent   = document.getElementById("gauge-percent");
const gaugeIcon      = document.getElementById("gauge-icon");
const riskBadge      = document.getElementById("risk-badge");
const riskIconBadge  = document.getElementById("risk-icon-badge");
const riskLabelText  = document.getElementById("risk-label-text");
const recBody        = document.getElementById("rec-body");
const featureList    = document.getElementById("feature-list");

// ── Utilities ─────────────────────────────────────────────────
function showPanel(name) {
  idleState.classList.add("hidden");
  resultState.classList.add("hidden");
  errorState.classList.add("hidden");
  if (name === "idle")   idleState.classList.remove("hidden");
  if (name === "result") resultState.classList.remove("hidden");
  if (name === "error")  errorState.classList.remove("hidden");
}

function setLoading(loading) {
  predictBtn.disabled = loading;
  btnText.classList.toggle("hidden", loading);
  btnSpinner.classList.toggle("hidden", !loading);
}

function animateCounter(el, target, duration = 1200) {
  const start = performance.now();
  const from  = parseFloat(el.textContent) || 0;
  function tick(now) {
    const t = Math.min((now - start) / duration, 1);
    const ease = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
    el.textContent = Math.round(from + (target - from) * ease) + "%";
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function setGauge(prob, color) {
  const circumference = 314; // 2πr = 2 * π * 50 ≈ 314
  const offset = circumference - (prob / 100) * circumference;
  gaugeFill.style.strokeDashoffset = offset;
  gaugeFill.style.stroke = color;
}

function renderFeatures(features) {
  featureList.innerHTML = "";
  const max = features[0]?.importance || 1;
  features.forEach(f => {
    const pct = Math.round((f.importance / max) * 100);
    featureList.innerHTML += `
      <div class="feature-item">
        <div class="feature-name">
          <span>${formatFeatureName(f.name)}</span>
          <span>${f.importance.toFixed(1)}%</span>
        </div>
        <div class="feature-bar">
          <div class="feature-bar-fill" style="width:0%" data-target="${pct}%"></div>
        </div>
      </div>`;
  });
  // Animate bars after DOM paint
  requestAnimationFrame(() => {
    document.querySelectorAll(".feature-bar-fill").forEach(bar => {
      setTimeout(() => { bar.style.width = bar.dataset.target; }, 50);
    });
  });
}

function formatFeatureName(name) {
  const map = {
    age:"Age", sex:"Sex", cp:"Chest Pain Type", trestbps:"Resting BP",
    chol:"Cholesterol", fbs:"Fasting BS", restecg:"Resting ECG",
    thalach:"Max Heart Rate", exang:"Exercise Angina", oldpeak:"ST Depression",
    slope:"ST Slope", ca:"Major Vessels", thal:"Thalassemia",
  };
  return map[name] || name;
}

function getRiskKey(label) {
  if (label.toLowerCase().includes("low"))      return "low";
  if (label.toLowerCase().includes("moderate")) return "moderate";
  return "high";
}

// ── Fill sample data ──────────────────────────────────────────
fillSampleBtn.addEventListener("click", () => {
  Object.entries(SAMPLE_DATA).forEach(([key, val]) => {
    const el = document.getElementById(key);
    if (el) el.value = val;
  });
  // Clear invalid highlights
  form.querySelectorAll(".invalid").forEach(el => el.classList.remove("invalid"));
});

// ── Form validation ───────────────────────────────────────────
function validateForm() {
  let valid = true;
  form.querySelectorAll("input, select").forEach(el => {
    const empty = el.value === "" || el.value === null;
    el.classList.toggle("invalid", empty);
    if (empty) valid = false;
  });
  return valid;
}

// ── Submit ────────────────────────────────────────────────────
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!validateForm()) return;

  setLoading(true);

  const payload = {};
  Object.keys(SAMPLE_DATA).forEach(key => {
    const el = document.getElementById(key);
    payload[key] = parseFloat(el.value);
  });

  try {
    const res = await fetch("/predict", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok || data.error) {
      throw new Error(data.error || "Server error");
    }

    // ── Render results ─────────────────────────────────────
    showPanel("result");
    if (typeof gsap !== "undefined") {
      gsap.fromTo("#result-state", 
        { opacity: 0, y: 15 }, 
        { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
      );
    }

    const prob  = data.probability;
    const color = data.risk_color;
    const rkey  = getRiskKey(data.risk_label);

    // Gauge
    setTimeout(() => setGauge(prob, color), 50);
    animateCounter(gaugePercent, prob, 1200);
    gaugeIcon.textContent = data.risk_icon;

    // Badge
    riskBadge.style.background   = color + "18";
    riskBadge.style.borderColor  = color + "44";
    riskBadge.style.color        = color;
    riskIconBadge.textContent    = data.risk_icon;
    riskLabelText.textContent    = data.risk_label;

    // Recommendation
    recBody.textContent = RECOMMENDATIONS[rkey];

    // Feature importance
    renderFeatures(data.top_features);

    // Scroll results into view on mobile
    if (window.innerWidth < 900) {
      document.getElementById("results-panel").scrollIntoView({ behavior: "smooth", block: "start" });
    }

  } catch (err) {
    showPanel("error");
    errorMsg.textContent = err.message;
  } finally {
    setLoading(false);
  }
});



// ── Clear invalid on input ────────────────────────────────────
form.querySelectorAll("input, select").forEach(el => {
  el.addEventListener("input", () => el.classList.remove("invalid"));
  el.addEventListener("change", () => el.classList.remove("invalid"));
});

// ── Initial GSAP Animations ───────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  if (typeof gsap === "undefined") return;

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  // Initial hiding to prevent flash
  gsap.set(".header", { y: -20, opacity: 0 });
  gsap.set(".hero-tag", { y: 20, opacity: 0 });
  gsap.set(".hero-title", { y: 20, opacity: 0 });
  gsap.set(".hero-subtitle", { y: 20, opacity: 0 });
  gsap.set(".stat-chip", { y: 20, opacity: 0 });
  gsap.set(".form-card", { y: 30, opacity: 0 });
  gsap.set(".results-panel", { x: 30, opacity: 0 });

  // Cinematic sequence
  tl.to(".header", { y: 0, opacity: 1, duration: 0.8 })
    .to(".hero-tag", { y: 0, opacity: 1, duration: 0.6 }, "-=0.4")
    .to(".hero-title", { y: 0, opacity: 1, duration: 0.6 }, "-=0.4")
    .to(".hero-subtitle", { y: 0, opacity: 1, duration: 0.6 }, "-=0.4")
    .to(".stat-chip", { y: 0, opacity: 1, duration: 0.5, stagger: 0.1 }, "-=0.4")
    .to(".form-card", { y: 0, opacity: 1, duration: 0.8 }, "-=0.4")
    .to(".results-panel", { x: 0, opacity: 1, duration: 0.8 }, "-=0.6");
});

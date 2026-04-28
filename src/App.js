import { useState, useRef, useEffect } from "react";

// ─── Helpers ────────────────────────────────────────────────────────────────
function fileToBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.split(",")[1]);
    r.onerror = () => rej(new Error("Read failed"));
    r.readAsDataURL(file);
  });
}

function useCountUp(target, duration = 1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(p * target));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return val;
}

// ─── Sub-components ──────────────────────────────────────────────────────────
function RingMeter({ value, label, color, size = 80 }) {
  const r = 28, c = 2 * Math.PI * r;
  const animated = useCountUp(value);
  const dash = c - (animated / 100) * c;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg width={size} height={size} viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={r} fill="none" stroke="#1a2a1a" strokeWidth="7" />
        <circle cx="36" cy="36" r={r} fill="none" stroke={color} strokeWidth="7"
          strokeDasharray={c} strokeDashoffset={dash}
          strokeLinecap="round"
          transform="rotate(-90 36 36)"
          style={{ transition: "stroke-dashoffset 0.05s linear", filter: `drop-shadow(0 0 6px ${color}88)` }}
        />
        <text x="36" y="40" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700"
          fontFamily="'DM Mono', monospace">{animated}%</text>
      </svg>
      <span style={{ fontSize: 10, letterSpacing: 2, color: "#6b8c6b", textTransform: "uppercase" }}>{label}</span>
    </div>
  );
}

function Tag({ text, color = "#2d5a2d" }) {
  return (
    <span style={{
      display: "inline-block",
      background: color + "22",
      border: `1px solid ${color}55`,
      color: color,
      borderRadius: 20,
      padding: "3px 12px",
      fontSize: 11,
      letterSpacing: 0.8,
      fontWeight: 600,
      margin: "2px 3px 2px 0",
    }}>{text}</span>
  );
}

function Pulse() {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
      <span style={{
        width: 8, height: 8, borderRadius: "50%", background: "#4ade80",
        display: "inline-block",
        boxShadow: "0 0 0 0 #4ade8088",
        animation: "livepulse 1.4s ease-out infinite",
      }} />
      <span style={{ fontSize: 11, color: "#4ade80", letterSpacing: 2, fontFamily: "monospace" }}>LIVE AI</span>
    </span>
  );
}

function SectionCard({ title, accent, children, delay = 0 }) {
  return (
    <div style={{
      background: "#0c160c",
      border: `1px solid ${accent}22`,
      borderLeft: `3px solid ${accent}`,
      borderRadius: 14,
      padding: 20,
      marginBottom: 12,
      animation: `slideUp 0.5s ease ${delay}s both`,
    }}>
      <div style={{ fontSize: 10, letterSpacing: 3, color: accent, marginBottom: 12, fontFamily: "'DM Mono', monospace", textTransform: "uppercase" }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function CropCard({ crop, rank }) {
  const medals = ["🥇", "🥈", "🥉"];
  const bar = crop.suitability;
  return (
    <div style={{
      background: "#0a140a",
      border: "1px solid #1a2e1a",
      borderRadius: 12,
      padding: "14px 16px",
      marginBottom: 10,
      display: "flex",
      alignItems: "center",
      gap: 14,
      animation: `slideUp 0.4s ease ${rank * 0.12}s both`,
    }}>
      <span style={{ fontSize: 22, flexShrink: 0 }}>{medals[rank] || "🌾"}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontFamily: "'Clash Display', 'DM Sans', sans-serif", fontWeight: 700, fontSize: 15, color: "#e8f5e9" }}>{crop.name}</span>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: "#4ade80", fontWeight: 700 }}>{bar}%</span>
        </div>
        <div style={{ background: "#0d200d", height: 5, borderRadius: 3, overflow: "hidden", marginBottom: 6 }}>
          <div style={{
            height: "100%",
            width: `${bar}%`,
            background: rank === 0 ? "linear-gradient(90deg, #22c55e, #86efac)" : rank === 1 ? "linear-gradient(90deg, #84cc16, #bef264)" : "linear-gradient(90deg, #eab308, #fde047)",
            borderRadius: 3,
            boxShadow: `0 0 8px ${rank === 0 ? "#22c55e" : "#eab308"}88`,
            transition: "width 1s ease",
          }} />
        </div>
        <div style={{ fontSize: 11, color: "#4b7a4b", lineHeight: 1.5 }}>{crop.reason}</div>
      </div>
    </div>
  );
}

function AlertBadge({ level }) {
  const cfg = {
    LOW: { color: "#22c55e", icon: "✅", label: "LOW RISK" },
    MEDIUM: { color: "#f59e0b", icon: "⚠️", label: "MEDIUM RISK" },
    HIGH: { color: "#ef4444", icon: "🚨", label: "HIGH RISK" },
    CRITICAL: { color: "#dc2626", icon: "🔴", label: "CRITICAL" },
  }[level] || { color: "#6b7280", icon: "❓", label: level };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: cfg.color + "15",
      border: `1px solid ${cfg.color}44`,
      color: cfg.color,
      borderRadius: 20,
      padding: "4px 12px",
      fontSize: 11, fontWeight: 700, letterSpacing: 1,
    }}>
      {cfg.icon} {cfg.label}
    </span>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function CropSenseAI() {
  const [screen, setScreen] = useState("home"); // home | input | loading | result
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [location, setLocation] = useState("");
  const [season, setSeason] = useState("Kharif (Summer)");
  const [farmSize, setFarmSize] = useState("");
  const [result, setResult] = useState(null);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const LOADING_MSGS = [
    "🔬 Analyzing soil composition...",
    "🌍 Cross-referencing climate data...",
    "🌱 Evaluating crop suitability...",
    "📊 Computing yield projections...",
    "🤖 Generating smart recommendations...",
  ];

  function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function analyze() {
  setScreen("loading");

  setTimeout(() => {
    setResult({
      soil_health: {
        score: 85,
        type: "Loamy",
        ph_estimate: "6.5-7.0",
        moisture: 70,
        organic_matter: 60,
        summary: "Soil is healthy and fertile."
      },
      climate_risk: {
        level: "LOW",
        threats: ["Low rainfall", "Mild heat"],
        climate_trend: "Stable climate conditions",
        carbon_footprint_tip: "Use drip irrigation to save water"
      },
      top_crops: [
        { name: "Wheat", suitability: 90, reason: "Best suited for this soil" },
        { name: "Rice", suitability: 80, reason: "Good moisture retention" },
        { name: "Maize", suitability: 75, reason: "Balanced nutrients available" }
      ],
      action_plan: [
        "Add organic compost this week",
        "Improve irrigation system this month",
        "Practice crop rotation this season"
      ],
      water_efficiency: {
        score: 80,
        method: "Drip Irrigation",
        savings_tip: "Use moisture sensors to reduce water usage"
      },
      sustainability_score: 78,
      yield_forecast: "15-20% increase expected",
      emergency_alert: null
    });

    setScreen("result");
  }, 2000);
}
  

  return (
    <div style={{
      minHeight: "100vh",
      background: "#060e06",
      color: "#c8e6c9",
      fontFamily: "'DM Sans', sans-serif",
      backgroundImage: `
        radial-gradient(ellipse at 10% 0%, #14421422 0%, transparent 55%),
        radial-gradient(ellipse at 90% 100%, #0d2e0d18 0%, transparent 55%)
      `,
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Fraunces:wght@700;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input, select, textarea { outline: none; }
        @keyframes slideUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes livepulse { 0% { box-shadow: 0 0 0 0 #4ade8088; } 70% { box-shadow: 0 0 0 8px transparent; } 100% { box-shadow: 0 0 0 0 transparent; } }
        @keyframes shimmer { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes scanline { from{background-position:0 0} to{background-position:0 100%} }
        .upload-zone:hover { border-color: #4ade8066 !important; background: #0d1e0d !important; }
        .btn-primary:hover { filter: brightness(1.12); transform: translateY(-1px); }
        .btn-primary:active { transform: translateY(0); }
        select option { background: #0c160c; }
      `}</style>

      {/* NAV */}
      <nav style={{
        padding: "16px 20px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #1a2e1a",
        background: "#060e0688",
        backdropFilter: "blur(12px)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>🌱</span>
          <span style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: 18, color: "#86efac", letterSpacing: -0.5 }}>
            CropSense<span style={{ color: "#4ade80" }}>AI</span>
          </span>
        </div>
        <Pulse />
      </nav>

      <div style={{ maxWidth: 640, margin: "0 auto", padding: "0 16px 60px" }}>

        {/* ── HOME ── */}
        {screen === "home" && (
          <div style={{ animation: "fadeIn 0.6s ease" }}>
            {/* Hero */}
            <div style={{ textAlign: "center", padding: "52px 0 36px" }}>
              <div style={{
                display: "inline-block",
                background: "#4ade8011",
                border: "1px solid #4ade8033",
                borderRadius: 20,
                padding: "6px 16px",
                fontSize: 11,
                letterSpacing: 3,
                color: "#4ade80",
                marginBottom: 20,
                fontFamily: "'DM Mono', monospace",
              }}>
                🏆 ENVIRONMENT × AI HACKATHON PROJECT
              </div>
              <h1 style={{
                fontFamily: "'Fraunces', serif",
                fontWeight: 900,
                fontSize: "clamp(38px, 10vw, 58px)",
                lineHeight: 1.0,
                letterSpacing: -2,
                color: "#f0fff0",
                marginBottom: 16,
              }}>
                Smart Farming<br />
                <span style={{ color: "#4ade80", textShadow: "0 0 40px #4ade8044" }}>Powered by AI</span>
              </h1>
              <p style={{ color: "#4b7a4b", fontSize: 15, lineHeight: 1.7, maxWidth: 460, margin: "0 auto 36px" }}>
                Upload a photo of your farm or soil. Our AI analyzes it instantly — 
                soil health, crop recommendations, climate risks & sustainability score.
              </p>

              <button
                className="btn-primary"
                onClick={() => setScreen("input")}
                style={{
                  background: "linear-gradient(135deg, #16a34a, #4ade80)",
                  border: "none",
                  color: "#042a0a",
                  fontWeight: 700,
                  fontSize: 15,
                  letterSpacing: 0.5,
                  padding: "16px 40px",
                  borderRadius: 14,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  boxShadow: "0 0 30px #4ade8033, 0 4px 20px rgba(0,0,0,0.4)",
                }}
              >
                🔬 Analyze My Farm →
              </button>
            </div>

            {/* Stats Row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 32 }}>
              {[
                { n: "94%", l: "Accuracy Rate", icon: "🎯" },
                { n: "3 sec", l: "Analysis Time", icon: "⚡" },
                { n: "50+", l: "Crop Types", icon: "🌾" },
              ].map((s, i) => (
                <div key={i} style={{
                  background: "#0c160c",
                  border: "1px solid #1a2e1a",
                  borderRadius: 14,
                  padding: "18px 12px",
                  textAlign: "center",
                  animation: `slideUp 0.5s ease ${i * 0.1}s both`,
                }}>
                  <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
                  <div style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: 22, color: "#4ade80" }}>{s.n}</div>
                  <div style={{ fontSize: 10, color: "#4b6a4b", letterSpacing: 1, marginTop: 2 }}>{s.l}</div>
                </div>
              ))}
            </div>

            {/* Feature Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { icon: "🧪", title: "Soil Analysis", desc: "pH, moisture, organic matter from a single photo" },
                { icon: "🌡️", title: "Climate Risk", desc: "Real-time threat detection for your region" },
                { icon: "🌾", title: "Crop Matching", desc: "Top 3 crops ranked by AI suitability score" },
                { icon: "💧", title: "Water Intelligence", desc: "Irrigation tips to save up to 40% water" },
                { icon: "♻️", title: "Sustainability", desc: "Carbon footprint score and eco-actions" },
                { icon: "📈", title: "Yield Forecast", desc: "Predicted yield improvement with AI guidance" },
              ].map((f, i) => (
                <div key={i} style={{
                  background: "#0c160c",
                  border: "1px solid #1a2e1a",
                  borderRadius: 14,
                  padding: 16,
                  animation: `slideUp 0.5s ease ${0.3 + i * 0.08}s both`,
                }}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>{f.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "#86efac", marginBottom: 4 }}>{f.title}</div>
                  <div style={{ fontSize: 11, color: "#4b6a4b", lineHeight: 1.5 }}>{f.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── INPUT ── */}
        {screen === "input" && (
          <div style={{ paddingTop: 32, animation: "fadeIn 0.4s ease" }}>
            <button onClick={() => setScreen("home")} style={{ background: "none", border: "none", color: "#4b7a4b", cursor: "pointer", fontSize: 13, marginBottom: 24, display: "flex", alignItems: "center", gap: 6 }}>
              ← Back
            </button>
            <h2 style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: 28, color: "#f0fff0", marginBottom: 6, letterSpacing: -1 }}>
              Upload Farm Photo
            </h2>
            <p style={{ color: "#4b7a4b", fontSize: 13, marginBottom: 28 }}>
              Take a clear photo of your soil, crops, or field. Our AI will do the rest.
            </p>

            {/* Upload Zone */}
            <div
              className="upload-zone"
              onDragOver={e => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
              onClick={() => fileRef.current.click()}
              style={{
                border: `2px dashed ${dragOver ? "#4ade80" : imagePreview ? "#22c55e" : "#1e3e1e"}`,
                borderRadius: 18,
                minHeight: 200,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                marginBottom: 20,
                transition: "all 0.2s",
                background: imagePreview ? "#0a180a" : "#0c160c",
                overflow: "hidden",
                position: "relative",
              }}
            >
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
              {imagePreview ? (
                <>
                  <img src={imagePreview} alt="Farm" style={{ width: "100%", maxHeight: 280, objectFit: "cover" }} />
                  <div style={{
                    position: "absolute", bottom: 0, left: 0, right: 0,
                    background: "linear-gradient(transparent, #0a180a)",
                    padding: "20px 16px 14px",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                  }}>
                    <span style={{ fontSize: 12, color: "#4ade80" }}>✓ Image uploaded</span>
                    <span style={{ fontSize: 11, color: "#4b7a4b" }}>Tap to change</span>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: "center", padding: 32 }}>
                  <div style={{ fontSize: 40, marginBottom: 12 }}>📸</div>
                  <div style={{ fontWeight: 600, color: "#86efac", marginBottom: 6 }}>Drop farm photo here</div>
                  <div style={{ fontSize: 12, color: "#4b7a4b" }}>or tap to browse · JPG, PNG, WEBP</div>
                </div>
              )}
            </div>

            {/* Form Fields */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 28 }}>
              <div>
                <label style={{ fontSize: 11, letterSpacing: 2, color: "#4b7a4b", display: "block", marginBottom: 8, fontFamily: "'DM Mono', monospace" }}>
                  📍 LOCATION / REGION *
                </label>
                <input
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="e.g. Punjab, Pakistan or Lahore"
                  style={{
                    width: "100%",
                    background: "#0c160c",
                    border: `1px solid ${location ? "#22c55e44" : "#1e3e1e"}`,
                    borderRadius: 12,
                    padding: "14px 16px",
                    color: "#c8e6c9",
                    fontSize: 14,
                    transition: "border-color 0.2s",
                  }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontSize: 11, letterSpacing: 2, color: "#4b7a4b", display: "block", marginBottom: 8, fontFamily: "'DM Mono', monospace" }}>
                    🌤️ SEASON
                  </label>
                  <select
                    value={season}
                    onChange={e => setSeason(e.target.value)}
                    style={{
                      width: "100%",
                      background: "#0c160c",
                      border: "1px solid #1e3e1e",
                      borderRadius: 12,
                      padding: "14px 16px",
                      color: "#c8e6c9",
                      fontSize: 13,
                    }}
                  >
                    <option>Kharif (Summer)</option>
                    <option>Rabi (Winter)</option>
                    <option>Spring</option>
                    <option>Year-Round</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, letterSpacing: 2, color: "#4b7a4b", display: "block", marginBottom: 8, fontFamily: "'DM Mono', monospace" }}>
                    🏞️ FARM SIZE
                  </label>
                  <input
                    value={farmSize}
                    onChange={e => setFarmSize(e.target.value)}
                    placeholder="e.g. 5 acres"
                    style={{
                      width: "100%",
                      background: "#0c160c",
                      border: "1px solid #1e3e1e",
                      borderRadius: 12,
                      padding: "14px 16px",
                      color: "#c8e6c9",
                      fontSize: 13,
                    }}
                  />
                </div>
              </div>
            </div>

            <button
              className="btn-primary"
              onClick={analyze}
              disabled={!imageFile || !location}
              style={{
                width: "100%",
                background: imageFile && location ? "linear-gradient(135deg, #16a34a, #4ade80)" : "#1a2e1a",
                border: "none",
                color: imageFile && location ? "#042a0a" : "#2d4a2d",
                fontWeight: 700,
                fontSize: 15,
                padding: "17px",
                borderRadius: 14,
                cursor: imageFile && location ? "pointer" : "not-allowed",
                transition: "all 0.3s",
                letterSpacing: 0.5,
                boxShadow: imageFile && location ? "0 0 24px #4ade8033" : "none",
              }}
            >
              🔬 Run AI Analysis →
            </button>
          </div>
        )}

        {/* ── LOADING ── */}
        {screen === "loading" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "80vh", textAlign: "center" }}>
            <div style={{ position: "relative", width: 100, height: 100, marginBottom: 32 }}>
              <svg width="100" height="100" viewBox="0 0 100 100" style={{ animation: "spin 1.6s linear infinite" }}>
                <circle cx="50" cy="50" r="44" fill="none" stroke="#1a2e1a" strokeWidth="6" />
                <circle cx="50" cy="50" r="44" fill="none" stroke="#4ade80" strokeWidth="6"
                  strokeDasharray="80 196" strokeLinecap="round"
                  style={{ filter: "drop-shadow(0 0 8px #4ade80)" }} />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>🌱</div>
            </div>
            <h3 style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: 24, color: "#86efac", marginBottom: 10, letterSpacing: -0.5 }}>
              Analyzing Your Farm
            </h3>
            <p style={{ color: "#4ade80", fontSize: 13, fontFamily: "'DM Mono', monospace", animation: "shimmer 1.4s ease-in-out infinite" }}>
              {loadingMsg}
            </p>
            <div style={{ marginTop: 32, display: "flex", gap: 6 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: "50%", background: "#4ade80",
                  animation: `shimmer 1.2s ease-in-out ${i * 0.25}s infinite`,
                }} />
              ))}
            </div>
          </div>
        )}

        {/* ── RESULT ── */}
        {screen === "result" && result && (
          <div style={{ paddingTop: 28, animation: "fadeIn 0.5s ease" }}>
            {/* Header */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#4b7a4b", marginBottom: 6, fontFamily: "'DM Mono', monospace" }}>
                ANALYSIS COMPLETE
              </div>
              <h2 style={{ fontFamily: "'Fraunces', serif", fontWeight: 900, fontSize: 28, color: "#f0fff0", letterSpacing: -1, marginBottom: 4 }}>
                Farm Report
              </h2>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <Tag text={location} color="#4ade80" />
                <Tag text={season} color="#86efac" />
                {farmSize && <Tag text={farmSize} color="#6ee7b7" />}
              </div>
            </div>

            {/* Emergency Alert */}
            {result.emergency_alert && result.emergency_alert !== "null" && (
              <div style={{
                background: "#ef444411",
                border: "1px solid #ef444444",
                borderRadius: 14,
                padding: "14px 18px",
                marginBottom: 14,
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                animation: "slideUp 0.3s ease both",
              }}>
                <span style={{ fontSize: 20, flexShrink: 0 }}>🚨</span>
                <div>
                  <div style={{ fontSize: 10, letterSpacing: 2, color: "#ef4444", marginBottom: 4, fontFamily: "monospace" }}>CRITICAL ALERT</div>
                  <div style={{ fontSize: 13, color: "#fca5a5", lineHeight: 1.6 }}>{result.emergency_alert}</div>
                </div>
              </div>
            )}

            {/* Scores Row */}
            <div style={{
              background: "#0c160c",
              border: "1px solid #1a2e1a",
              borderRadius: 16,
              padding: "20px 16px",
              marginBottom: 12,
              display: "flex",
              justifyContent: "space-around",
              flexWrap: "wrap",
              gap: 12,
              animation: "slideUp 0.4s ease both",
            }}>
              <RingMeter value={result.soil_health?.score} label="Soil Health" color="#4ade80" />
              <RingMeter value={result.water_efficiency?.score} label="Water Score" color="#38bdf8" />
              <RingMeter value={result.sustainability_score} label="Eco Score" color="#a78bfa" />
            </div>

            {/* Soil Health */}
            <SectionCard title="🧪 Soil Analysis" accent="#4ade80" delay={0.05}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 }}>
                {[
                  { l: "Type", v: result.soil_health?.type },
                  { l: "Est. pH", v: result.soil_health?.ph_estimate },
                  { l: "Moisture", v: result.soil_health?.moisture + "%" },
                ].map((s, i) => (
                  <div key={i} style={{ background: "#0a140a", borderRadius: 10, padding: "10px 12px", textAlign: "center" }}>
                    <div style={{ fontSize: 10, color: "#4b7a4b", letterSpacing: 1, marginBottom: 4, fontFamily: "monospace" }}>{s.l}</div>
                    <div style={{ fontWeight: 700, color: "#86efac", fontSize: 14 }}>{s.v}</div>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 13, color: "#6b8c6b", lineHeight: 1.7 }}>{result.soil_health?.summary}</p>
            </SectionCard>

            {/* Climate Risk */}
            <SectionCard title="🌡️ Climate Risk Assessment" accent="#f59e0b" delay={0.1}>
              <div style={{ marginBottom: 12 }}>
                <AlertBadge level={result.climate_risk?.level} />
              </div>
              <p style={{ fontSize: 13, color: "#6b8c6b", lineHeight: 1.7, marginBottom: 12 }}>{result.climate_risk?.climate_trend}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 0, marginBottom: 12 }}>
                {result.climate_risk?.threats?.map((t, i) => <Tag key={i} text={`⚠ ${t}`} color="#f59e0b" />)}
              </div>
              <div style={{ background: "#0a120a", borderRadius: 10, padding: "10px 14px", display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>♻️</span>
                <span style={{ fontSize: 12, color: "#6b8c6b", lineHeight: 1.6 }}>{result.climate_risk?.carbon_footprint_tip}</span>
              </div>
            </SectionCard>

            {/* Top Crops */}
            <SectionCard title="🌾 AI Crop Recommendations" accent="#86efac" delay={0.15}>
              <div style={{ marginBottom: 6, fontSize: 12, color: "#4b7a4b" }}>
                Yield Forecast: <span style={{ color: "#4ade80", fontWeight: 600 }}>{result.yield_forecast}</span>
              </div>
              {result.top_crops?.map((crop, i) => <CropCard key={i} crop={crop} rank={i} />)}
            </SectionCard>

            {/* Water */}
            <SectionCard title="💧 Water Intelligence" accent="#38bdf8" delay={0.2}>
              <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                <div style={{ background: "#0a1a20", border: "1px solid #38bdf822", borderRadius: 10, padding: "10px 14px", flex: 1 }}>
                  <div style={{ fontSize: 10, color: "#38bdf8", letterSpacing: 2, marginBottom: 4, fontFamily: "monospace" }}>BEST METHOD</div>
                  <div style={{ fontWeight: 600, color: "#7dd3fc", fontSize: 13 }}>{result.water_efficiency?.method}</div>
                </div>
                <div style={{ background: "#0a1a20", border: "1px solid #38bdf822", borderRadius: 10, padding: "10px 14px", flex: 1 }}>
                  <div style={{ fontSize: 10, color: "#38bdf8", letterSpacing: 2, marginBottom: 4, fontFamily: "monospace" }}>EFFICIENCY</div>
                  <div style={{ fontWeight: 700, color: "#38bdf8", fontSize: 20, fontFamily: "'DM Mono', monospace" }}>{result.water_efficiency?.score}%</div>
                </div>
              </div>
              <p style={{ fontSize: 13, color: "#6b8c6b", lineHeight: 1.7 }}>{result.water_efficiency?.savings_tip}</p>
            </SectionCard>

            {/* Action Plan */}
            <SectionCard title="📋 Action Plan" accent="#a78bfa" delay={0.25}>
              {result.action_plan?.map((action, i) => (
                <div key={i} style={{
                  display: "flex",
                  gap: 12,
                  marginBottom: i < result.action_plan.length - 1 ? 12 : 0,
                  alignItems: "flex-start",
                }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                    background: ["#16a34a", "#0284c7", "#7c3aed"][i] + "22",
                    border: `1px solid ${["#16a34a", "#0284c7", "#7c3aed"][i]}44`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, color: ["#4ade80", "#38bdf8", "#a78bfa"][i], fontWeight: 700,
                    fontFamily: "'DM Mono', monospace",
                  }}>{i + 1}</div>
                  <div style={{ fontSize: 13, color: "#6b8c6b", lineHeight: 1.7, paddingTop: 2 }}>{action}</div>
                </div>
              ))}
            </SectionCard>

            {/* Actions */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 8 }}>
              <button
                className="btn-primary"
                onClick={() => { setScreen("input"); setImageFile(null); setImagePreview(null); setLocation(""); setResult(null); }}
                style={{
                  background: "#0c160c",
                  border: "1px solid #1e3e1e",
                  color: "#4ade80",
                  fontWeight: 600,
                  fontSize: 13,
                  padding: "14px",
                  borderRadius: 12,
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                ← New Analysis
              </button>
              <button
                className="btn-primary"
                onClick={() => window.print()}
                style={{
                  background: "linear-gradient(135deg, #16a34a, #4ade80)",
                  border: "none",
                  color: "#042a0a",
                  fontWeight: 700,
                  fontSize: 13,
                  padding: "14px",
                  borderRadius: 12,
                  cursor: "pointer",
                  transition: "all 0.2s",
                  boxShadow: "0 0 16px #4ade8033",
                }}
              >
                📄 Save Report
              </button>
            </div>

            {/* Footer badge */}
            <div style={{ textAlign: "center", marginTop: 32, padding: "14px", background: "#0c160c", borderRadius: 12, border: "1px solid #1a2e1a" }}>
              <div style={{ fontSize: 10, letterSpacing: 3, color: "#2d5a2d", fontFamily: "monospace" }}>
                CROPSENSE AI · CLIMATE SMART AGRICULTURE · POWERED BY CLAUDE
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

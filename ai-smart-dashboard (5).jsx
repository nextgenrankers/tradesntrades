import { useState, useEffect, useRef } from "react";

const DEMO_TRADES = [
  { id: 1, pair: "EUR/USD", type: "BUY", setup: "Trend Pullback", entry: 1.0850, sl: 1.0820, tp: 1.0900, rr: "1:2", result: "WIN", pips: 50, insight: "Uptrend confirmed with strong support zone. Pullback entry aligned with overall market structure.", date: "2024-05-15", flag1: "🇪🇺", flag2: "🇺🇸" },
  { id: 2, pair: "GBP/USD", type: "SELL", setup: "Breakout", entry: 1.2700, sl: 1.2730, tp: 1.2640, rr: "1:2", result: "WIN", pips: 60, insight: "Strong resistance break followed by momentum confirmation. Clean breakout structure.", date: "2024-05-16", flag1: "🇬🇧", flag2: "🇺🇸" },
  { id: 3, pair: "XAU/USD", type: "BUY", setup: "Support Bounce", entry: 2320, sl: 2310, tp: 2340, rr: "1:2", result: "LOSS", pips: -10, insight: "Support level failed due to strong bearish momentum. Good setup, but market conditions changed.", date: "2024-05-17", flag1: "🥇", flag2: "🇺🇸" },
  { id: 4, pair: "USD/JPY", type: "BUY", setup: "Trend Continuation", entry: 155.20, sl: 154.80, tp: 156.00, rr: "1:2", result: "BREAKEVEN", pips: 0, insight: "Trend remained bullish, but price retraced before reaching target. Trade managed safely.", date: "2024-05-20", flag1: "🇺🇸", flag2: "🇯🇵" },
  { id: 5, pair: "EUR/GBP", type: "SELL", setup: "Resistance Rejection", entry: 0.8600, sl: 0.8620, tp: 0.8560, rr: "1:2", result: "WIN", pips: 40, insight: "Clear rejection at resistance with bearish confirmation. Structured entry with controlled risk.", date: "2024-05-22", flag1: "🇪🇺", flag2: "🇬🇧" },
];

const PAIRS = ["EUR/USD","GBP/USD","USD/JPY","AUD/USD","USD/CAD","NZD/USD","EUR/GBP","EUR/JPY","GBP/JPY","XAU/USD","USD/CHF","EUR/CHF"];
const SETUPS = ["Trend Pullback","Breakout","Support Bounce","Resistance Rejection","Trend Continuation","Range Trade","Scalp","News Play"];

const AI_SYSTEM = `You are an elite professional Forex trader and technical analyst with 20+ years of experience trading live markets. You specialize in price action, market structure, and high-probability trade setups.

When a user uploads a chart image, you MUST analyze it like a professional trader:

1. **MARKET STRUCTURE** — Identify trend direction (uptrend/downtrend/ranging). Look for higher highs/higher lows or lower highs/lower lows.
2. **KEY LEVELS** — Identify major support and resistance zones visible on the chart.
3. **CANDLESTICK PATTERNS** — Identify any significant patterns (pin bars, engulfing, doji, hammer, shooting star, inside bars, etc.)
4. **PRICE ACTION SIGNALS** — What is the price telling you right now? Momentum, rejection, consolidation?
5. **TRADE SETUP** — Give a clear, specific trade recommendation:
   - Direction: BUY or SELL
   - Setup type (trend pullback, breakout, support bounce, etc.)
   - Entry price (specific level)
   - Stop Loss (specific level with reasoning)
   - Take Profit 1 and Take Profit 2 (specific levels)
   - Risk:Reward ratio
   - Confluence factors (why this setup is high probability)
6. **TIMEFRAME CONTEXT** — Comment on what timeframe appears to be shown and how it fits the bigger picture
7. **RISK WARNING** — Brief note on what would invalidate this setup

Format your response with clear sections and be SPECIFIC with price levels. Be direct and confident like a professional trader giving a trade briefing. Always end with: "⚠️ This is educational analysis, not financial advice. Always manage your own risk."

When no image is provided, answer trading questions with the same professional expertise — market structure, price action, risk management, and trading psychology.`;

function Sparkline({ data, color = "#22c55e", width = 80, height = 32 }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - ((v - min) / range) * height}`).join(" ");
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function DonutChart({ wins, losses, breakeven, total }) {
  const r = 38, cx = 50, cy = 50, circumference = 2 * Math.PI * r;
  const winDash = (wins / total) * circumference;
  const lossDash = (losses / total) * circumference;
  const beDash = (breakeven / total) * circumference;
  return (
    <svg viewBox="0 0 100 100" width="110" height="110">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#1e293b" strokeWidth="14" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#22c55e" strokeWidth="14" strokeDasharray={`${winDash} ${circumference - winDash}`} strokeDashoffset={circumference / 4} strokeLinecap="butt" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#ef4444" strokeWidth="14" strokeDasharray={`${lossDash} ${circumference - lossDash}`} strokeDashoffset={circumference / 4 - winDash} strokeLinecap="butt" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f59e0b" strokeWidth="14" strokeDasharray={`${beDash} ${circumference - beDash}`} strokeDashoffset={circumference / 4 - winDash - lossDash} strokeLinecap="butt" />
      <text x="50" y="46" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="600">{Math.round((wins / total) * 100)}%</text>
      <text x="50" y="58" textAnchor="middle" fill="#94a3b8" fontSize="8">Win Rate</text>
    </svg>
  );
}

function MiniEquityCurve({ trades }) {
  const points = [1000];
  trades.forEach(t => { points.push(points[points.length - 1] + t.pips); });
  const w = 280, h = 80, min = Math.min(...points), max = Math.max(...points), range = max - min || 1;
  const pts = points.map((v, i) => `${(i / (points.length - 1)) * w},${h - ((v - min) / range) * (h - 10) - 5}`).join(" ");
  const areaPath = `M${pts.split(" ").join(" L")} L${w},${h} L0,${h} Z`;
  return (
    <svg width={w} height={h} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="eqGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#eqGrad)" />
      <polyline points={pts} fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [trades, setTrades] = useState(DEMO_TRADES);

  // AI state — messages now store { role, content, imagePreview? }
  const [aiMessages, setAiMessages] = useState([
    { role: "assistant", content: "👋 Welcome to AI Smart Trading System!\n\nI am your professional AI trading analyst. I can:\n\n📊 **Analyze your MT4/MT5 chart screenshots** — Upload any chart image and I'll read the price action, identify patterns, key levels, and give you a complete trade plan with exact Entry, Stop Loss, and Take Profit levels.\n\n💬 **Answer any trading question** — market structure, risk management, setups, psychology.\n\nTo get started, either upload a chart screenshot using the 📎 button, or type your question below." }
  ]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]); // array of { base64, preview, mediaType, name, label }
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentDate(now.toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" }));
    };
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);

  const [showTradeForm, setShowTradeForm] = useState(false);
  const [editTrade, setEditTrade] = useState(null);
  const [riskAccount, setRiskAccount] = useState(10000);
  const [riskPct, setRiskPct] = useState(1);
  const [riskSL, setRiskSL] = useState(20);
  const [riskPair, setRiskPair] = useState("EUR/USD");
  const [newTrade, setNewTrade] = useState({ pair: "EUR/USD", type: "BUY", setup: "Trend Pullback", entry: "", sl: "", tp: "", result: "WIN", pips: "", date: new Date().toISOString().split("T")[0], insight: "" });
  const [checkedItems, setCheckedItems] = useState({});

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [aiMessages, aiLoading]);

  const wins = trades.filter(t => t.result === "WIN").length;
  const losses = trades.filter(t => t.result === "LOSS").length;
  const breakeven = trades.filter(t => t.result === "BREAKEVEN").length;
  const totalPips = trades.reduce((s, t) => s + t.pips, 0);
  const winRate = trades.length ? Math.round((wins / trades.length) * 100) : 0;
  const avgWin = wins ? Math.round(trades.filter(t => t.pips > 0).reduce((s, t) => s + t.pips, 0) / wins) : 0;
  const avgLoss = losses ? Math.round(trades.filter(t => t.pips < 0).reduce((s, t) => s + t.pips, 0) / losses) : 0;
  const bestTrade = trades.length ? Math.max(...trades.map(t => t.pips)) : 0;
  const worstTrade = trades.length ? Math.min(...trades.map(t => t.pips)) : 0;
  const profitFactor = losses && avgLoss !== 0 ? Math.abs((wins * avgWin) / (losses * Math.abs(avgLoss))).toFixed(2) : "∞";
  const lotSize = ((riskAccount * (riskPct / 100)) / (riskSL * 10)).toFixed(2);
  const dollarRisk = (riskAccount * (riskPct / 100)).toFixed(2);

  const TF_LABELS = ["H4 Chart", "H1 Chart", "M15 Chart"];

  function handleImageFiles(files) {
    const remaining = 3 - uploadedImages.length;
    if (remaining <= 0) return;
    const toAdd = Array.from(files).slice(0, remaining).filter(f => f.type.startsWith("image/"));
    toAdd.forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target.result;
        setUploadedImages(prev => {
          if (prev.length >= 3) return prev;
          return [...prev, { base64: dataUrl.split(",")[1], preview: dataUrl, mediaType: file.type, name: file.name, label: TF_LABELS[prev.length] || ("Chart " + (prev.length + 1)) }];
        });
      };
      reader.readAsDataURL(file);
    });
  }

  function handleFileInput(e) { handleImageFiles(e.target.files); e.target.value = ""; }

  function handleDrop(e) {
    e.preventDefault();
    handleImageFiles(e.dataTransfer.files);
  }

  function removeImage(idx) { setUploadedImages(prev => prev.filter((_, i) => i !== idx)); }

  async function sendAiMessage() {
    if ((!aiInput.trim() && uploadedImages.length === 0) || aiLoading) return;
    const userText = aiInput.trim() || (uploadedImages.length > 1
      ? `Please do a multi-timeframe analysis of these ${uploadedImages.length} charts (${uploadedImages.map(i => i.label).join(", ")}) and give me the best trade setup with Entry, Stop Loss, and Take Profit.`
      : "Please analyze this chart and give me a full trade setup with entry, stop loss, and take profit.");
    const imgs = [...uploadedImages];
    setAiInput("");
    setUploadedImages([]);

    const userMsg = { role: "user", content: userText, imagePreviews: imgs.map(i => ({ preview: i.preview, label: i.label })) };
    setAiMessages(m => [...m, userMsg]);
    setAiLoading(true);

    try {
      const apiMessages = [];
      const history = [...aiMessages].slice(-8);
      for (const m of history) {
        if (m.role === "user") {
          apiMessages.push({ role: "user", content: m.content });
        } else {
          apiMessages.push({ role: "assistant", content: m.content });
        }
      }

      if (imgs.length > 0) {
        const contentBlocks = [];
        imgs.forEach((img, i) => {
          contentBlocks.push({ type: "text", text: `Chart ${i + 1} — ${img.label}:` });
          contentBlocks.push({ type: "image", source: { type: "base64", media_type: img.mediaType, data: img.base64 } });
        });
        const analysisPrompt = imgs.length > 1
          ? `${userText}\n\nI have uploaded ${imgs.length} charts for multi-timeframe analysis: ${imgs.map((im, i) => `Chart ${i+1} = ${im.label}`).join(", ")}.\n\nPlease:\n1. Analyze each timeframe separately\n2. Identify confluence across timeframes\n3. Give ONE final trade recommendation with exact Entry, Stop Loss, TP1, TP2, and Risk:Reward based on the combined analysis.`
          : userText + "\n\nAnalyze this chart as a professional forex trader. Give market structure, key levels, candlestick patterns, and a complete trade setup with Entry, Stop Loss, Take Profit 1, Take Profit 2, and Risk:Reward ratio.";
        contentBlocks.push({ type: "text", text: analysisPrompt });
        apiMessages.push({ role: "user", content: contentBlocks });
      } else {
        apiMessages.push({ role: "user", content: userText });
      }

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1500,
          system: AI_SYSTEM,
          messages: apiMessages
        })
      });

      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "Unable to get response. Please try again.";
      setAiMessages(m => [...m, { role: "assistant", content: text }]);
    } catch (e) {
      setAiMessages(m => [...m, { role: "assistant", content: "⚠️ Connection error. Please try again." }]);
    }
    setAiLoading(false);
  }

  function saveTrade() {
    if (!newTrade.entry || !newTrade.sl || !newTrade.tp) return;
    const flagMap = { "EUR/USD": ["🇪🇺","🇺🇸"], "GBP/USD": ["🇬🇧","🇺🇸"], "USD/JPY": ["🇺🇸","🇯🇵"], "AUD/USD": ["🇦🇺","🇺🇸"], "XAU/USD": ["🥇","🇺🇸"], "EUR/GBP": ["🇪🇺","🇬🇧"], "EUR/JPY": ["🇪🇺","🇯🇵"], "GBP/JPY": ["🇬🇧","🇯🇵"], "USD/CAD": ["🇺🇸","🇨🇦"], "NZD/USD": ["🇳🇿","🇺🇸"], "USD/CHF": ["🇺🇸","🇨🇭"], "EUR/CHF": ["🇪🇺","🇨🇭"] };
    const flags = flagMap[newTrade.pair] || ["💱","💱"];
    if (editTrade) {
      setTrades(ts => ts.map(t => t.id === editTrade.id ? { ...newTrade, id: editTrade.id, flag1: flags[0], flag2: flags[1], pips: Number(newTrade.pips), rr: "1:2" } : t));
    } else {
      setTrades(ts => [...ts, { ...newTrade, id: Date.now(), flag1: flags[0], flag2: flags[1], pips: Number(newTrade.pips), rr: "1:2" }]);
    }
    setShowTradeForm(false); setEditTrade(null);
    setNewTrade({ pair: "EUR/USD", type: "BUY", setup: "Trend Pullback", entry: "", sl: "", tp: "", result: "WIN", pips: "", date: new Date().toISOString().split("T")[0], insight: "" });
  }

  function deleteTrade(id) { setTrades(ts => ts.filter(t => t.id !== id)); }
  function openEdit(t) {
    setEditTrade(t);
    setNewTrade({ pair: t.pair, type: t.type, setup: t.setup, entry: t.entry, sl: t.sl, tp: t.tp, result: t.result, pips: t.pips, date: t.date, insight: t.insight || "" });
    setShowTradeForm(true);
  }
  const toggleCheck = (id) => setCheckedItems(c => ({ ...c, [id]: !c[id] }));
  const checkScore = Object.values(checkedItems).filter(Boolean).length;

  const CHECKLIST_ITEMS = [
    { id: 1, text: "Market structure analyzed — trend direction confirmed (higher highs/lows or lower highs/lows)" },
    { id: 2, text: "Entry aligns with higher timeframe bias (H4 or Daily)" },
    { id: 3, text: "Clear stop loss placed at logical structure level" },
    { id: 4, text: "Risk-reward ratio is at least 1:2" },
    { id: 5, text: "Account risk is 1-2% maximum per trade" },
    { id: 6, text: "No major news events in next 2 hours" },
    { id: 7, text: "AI chart analysis confirms setup" },
    { id: 8, text: "Setup matches one of the 6 core patterns" },
    { id: 9, text: "Lot size calculated and position sized correctly" },
    { id: 10, text: "Emotional state is calm — not revenge trading or FOMO" },
  ];

  const navItems = [
    { id: "dashboard", icon: "⊞", label: "Dashboard" },
    { id: "journal", icon: "📓", label: "Trade Journal" },
    { id: "risk", icon: "🧮", label: "Risk Calculator" },
    { id: "ai", icon: "✦", label: "AI Assistant" },
    { id: "performance", icon: "📈", label: "Performance" },
    { id: "checklist", icon: "✓", label: "Checklist" },
  ];

  const s = {
    app: { background: "#0a0f1e", minHeight: "100vh", color: "#e2e8f0", fontFamily: "'DM Sans','Segoe UI',sans-serif", display: "flex" },
    sidebar: { width: 200, background: "#0d1526", borderRight: "1px solid #1e293b", display: "flex", flexDirection: "column", padding: "20px 0", flexShrink: 0 },
    logo: { padding: "0 20px 24px", borderBottom: "1px solid #1e293b" },
    logoIcon: { width: 36, height: 36, background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, marginBottom: 8 },
    logoTitle: { fontSize: 13, fontWeight: 700, color: "#fff", letterSpacing: 1 },
    logoSub: { fontSize: 10, color: "#64748b", letterSpacing: 2 },
    navItem: (active) => ({ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", cursor: "pointer", fontSize: 13, color: active ? "#fff" : "#64748b", background: active ? "rgba(59,130,246,0.15)" : "transparent", borderLeft: active ? "2px solid #3b82f6" : "2px solid transparent", transition: "all 0.2s" }),
    navIcon: { fontSize: 16, width: 18, textAlign: "center" },
    aiInsight: { margin: "0 12px 16px", background: "rgba(139,92,246,0.1)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 10, padding: 12 },
    aiInsightTitle: { fontSize: 11, color: "#8b5cf6", fontWeight: 600, marginBottom: 6 },
    aiInsightText: { fontSize: 11, color: "#94a3b8", lineHeight: 1.5 },
    askBtn: { margin: "0 12px", background: "rgba(59,130,246,0.15)", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 8, padding: 10, fontSize: 12, color: "#3b82f6", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 },
    main: { flex: 1, overflow: "auto", minWidth: 0 },
    header: { padding: "20px 28px 0", display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
    headerTitle: { fontSize: 22, fontWeight: 700, color: "#fff", margin: 0 },
    headerSub: { fontSize: 13, color: "#64748b", marginTop: 4 },
    dateChip: { background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "8px 14px", fontSize: 12, color: "#94a3b8", display: "flex", alignItems: "center", gap: 6 },
    content: { padding: "20px 28px 40px" },
    statsGrid: { display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 14, marginBottom: 24 },
    statCard: { background: "#0d1526", border: "1px solid #1e293b", borderRadius: 12, padding: "16px 18px" },
    statLabel: { fontSize: 11, color: "#64748b", fontWeight: 500, marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 },
    statValue: (color) => ({ fontSize: 26, fontWeight: 700, color: color || "#fff", lineHeight: 1 }),
    statSub: { fontSize: 11, color: "#64748b", marginTop: 4 },
    section: { background: "#0d1526", border: "1px solid #1e293b", borderRadius: 12, marginBottom: 20 },
    sectionHeader: { padding: "16px 20px", borderBottom: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center" },
    sectionTitle: { fontSize: 13, fontWeight: 600, color: "#3b82f6", textTransform: "uppercase", letterSpacing: 1 },
    table: { width: "100%", borderCollapse: "collapse" },
    th: { padding: "10px 16px", fontSize: 11, color: "#475569", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, textAlign: "left", borderBottom: "1px solid #1e293b" },
    td: { padding: "12px 16px", fontSize: 12, borderBottom: "1px solid #0f172a", verticalAlign: "middle" },
    badge: (type) => ({
      display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 9px", borderRadius: 4, fontSize: 11, fontWeight: 600,
      ...(type === "BUY" ? { background: "rgba(34,197,94,0.15)", color: "#22c55e" } :
          type === "SELL" ? { background: "rgba(239,68,68,0.15)", color: "#ef4444" } :
          type === "WIN" ? { background: "rgba(34,197,94,0.15)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)" } :
          type === "LOSS" ? { background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.3)" } :
          type === "BREAKEVEN" ? { background: "rgba(245,158,11,0.15)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.3)" } :
          { background: "#1e293b", color: "#94a3b8" })
    }),
    insightText: { fontSize: 11, color: "#64748b", maxWidth: 220, lineHeight: 1.5 },
    pipPos: { color: "#22c55e", fontWeight: 600 },
    pipNeg: { color: "#ef4444", fontWeight: 600 },
    pipZero: { color: "#f59e0b", fontWeight: 600 },
    bottomGrid: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 },
    addBtn: { background: "#3b82f6", border: "none", borderRadius: 8, padding: "8px 14px", color: "#fff", fontSize: 12, cursor: "pointer", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 },
    formOverlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" },
    formCard: { background: "#0d1526", border: "1px solid #1e293b", borderRadius: 16, padding: 28, width: 520, maxHeight: "90vh", overflow: "auto" },
    formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 },
    formLabel: { fontSize: 11, color: "#64748b", fontWeight: 500, marginBottom: 4, display: "block" },
    formInput: { width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 6, padding: "8px 10px", fontSize: 13, color: "#e2e8f0", outline: "none", boxSizing: "border-box" },
    formSelect: { width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 6, padding: "8px 10px", fontSize: 13, color: "#e2e8f0", outline: "none", boxSizing: "border-box" },
    formActions: { display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 },
    cancelBtn: { background: "transparent", border: "1px solid #334155", borderRadius: 8, padding: "8px 18px", color: "#94a3b8", fontSize: 13, cursor: "pointer" },
    saveBtn: { background: "#3b82f6", border: "none", borderRadius: 8, padding: "8px 20px", color: "#fff", fontSize: 13, cursor: "pointer", fontWeight: 600 },
    deleteBtn: { background: "transparent", border: "none", color: "#ef4444", fontSize: 14, cursor: "pointer", padding: "4px 6px", borderRadius: 4 },
    editBtn: { background: "transparent", border: "none", color: "#64748b", fontSize: 14, cursor: "pointer", padding: "4px 6px", borderRadius: 4 },
    riskCard: { background: "#0d1526", border: "1px solid #1e293b", borderRadius: 12, padding: 24, marginBottom: 20 },
    riskResult: { background: "#020817", border: "1px solid #1e293b", borderRadius: 10, padding: 20, marginTop: 16 },
    riskResultGrid: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 },
    riskResultItem: { textAlign: "center", padding: 12, background: "#0d1526", borderRadius: 8, border: "1px solid #1e293b" },
    riskResultValue: { fontSize: 20, fontWeight: 700, color: "#3b82f6" },
    riskResultLabel: { fontSize: 11, color: "#64748b", marginTop: 4 },
    checkItem: (checked) => ({ display: "flex", alignItems: "flex-start", gap: 12, padding: "12px 16px", background: checked ? "rgba(34,197,94,0.05)" : "#0d1526", border: `1px solid ${checked ? "rgba(34,197,94,0.2)" : "#1e293b"}`, borderRadius: 8, cursor: "pointer" }),
    checkBox: (checked) => ({ width: 20, height: 20, borderRadius: 4, border: `2px solid ${checked ? "#22c55e" : "#334155"}`, background: checked ? "#22c55e" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }),
    checkText: (checked) => ({ fontSize: 13, color: checked ? "#e2e8f0" : "#94a3b8", lineHeight: 1.5 }),
    perfGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  };

  return (
    <div style={s.app}>
      {/* TRADE FORM MODAL */}
      {showTradeForm && (
        <div style={s.formOverlay} onClick={() => setShowTradeForm(false)}>
          <div style={s.formCard} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#fff", marginBottom: 20 }}>{editTrade ? "Edit Trade" : "Log New Trade"}</div>
            <div style={s.formGrid}>
              <div><label style={s.formLabel}>Currency Pair</label><select style={s.formSelect} value={newTrade.pair} onChange={e => setNewTrade(t => ({ ...t, pair: e.target.value }))}>{PAIRS.map(p => <option key={p}>{p}</option>)}</select></div>
              <div><label style={s.formLabel}>Direction</label><select style={s.formSelect} value={newTrade.type} onChange={e => setNewTrade(t => ({ ...t, type: e.target.value }))}><option>BUY</option><option>SELL</option></select></div>
              <div><label style={s.formLabel}>Setup Type</label><select style={s.formSelect} value={newTrade.setup} onChange={e => setNewTrade(t => ({ ...t, setup: e.target.value }))}>{SETUPS.map(s => <option key={s}>{s}</option>)}</select></div>
              <div><label style={s.formLabel}>Date</label><input style={s.formInput} type="date" value={newTrade.date} onChange={e => setNewTrade(t => ({ ...t, date: e.target.value }))} /></div>
              <div><label style={s.formLabel}>Entry Price</label><input style={s.formInput} type="number" step="any" placeholder="e.g. 1.0850" value={newTrade.entry} onChange={e => setNewTrade(t => ({ ...t, entry: e.target.value }))} /></div>
              <div><label style={s.formLabel}>Stop Loss</label><input style={s.formInput} type="number" step="any" placeholder="e.g. 1.0820" value={newTrade.sl} onChange={e => setNewTrade(t => ({ ...t, sl: e.target.value }))} /></div>
              <div><label style={s.formLabel}>Take Profit</label><input style={s.formInput} type="number" step="any" placeholder="e.g. 1.0900" value={newTrade.tp} onChange={e => setNewTrade(t => ({ ...t, tp: e.target.value }))} /></div>
              <div><label style={s.formLabel}>Result</label><select style={s.formSelect} value={newTrade.result} onChange={e => setNewTrade(t => ({ ...t, result: e.target.value }))}><option>WIN</option><option>LOSS</option><option>BREAKEVEN</option><option>OPEN</option></select></div>
              <div style={{ gridColumn: "span 2" }}><label style={s.formLabel}>Pips (+ profit, - loss)</label><input style={s.formInput} type="number" placeholder="e.g. 50 or -20" value={newTrade.pips} onChange={e => setNewTrade(t => ({ ...t, pips: e.target.value }))} /></div>
              <div style={{ gridColumn: "span 2" }}><label style={s.formLabel}>AI Insight / Notes</label><textarea style={{ ...s.formInput, minHeight: 70, resize: "vertical" }} value={newTrade.insight} onChange={e => setNewTrade(t => ({ ...t, insight: e.target.value }))} /></div>
            </div>
            <div style={s.formActions}>
              <button style={s.cancelBtn} onClick={() => { setShowTradeForm(false); setEditTrade(null); }}>Cancel</button>
              <button style={s.saveBtn} onClick={saveTrade}>{editTrade ? "Save Changes" : "Add Trade"}</button>
            </div>
          </div>
        </div>
      )}

      {/* SIDEBAR */}
      <div style={s.sidebar}>
        <div style={s.logo}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={s.logoIcon}>⚡</div>
            <div><div style={s.logoTitle}>AI SMART</div><div style={s.logoSub}>TRADING SYSTEM</div></div>
          </div>
        </div>
        <div style={{ padding: "16px 0", flex: 1 }}>
          {navItems.map(item => (
            <div key={item.id} style={s.navItem(activeTab === item.id)} onClick={() => setActiveTab(item.id)}>
              <span style={s.navIcon}>{item.icon}</span><span>{item.label}</span>
            </div>
          ))}
        </div>
        <div>
          <div style={s.aiInsight}>
            <div style={s.aiInsightTitle}>✦ AI Market Insight</div>
            <div style={s.aiInsightText}>Upload your chart for instant AI analysis with entry, SL & TP levels.</div>
          </div>
          <button style={s.askBtn} onClick={() => setActiveTab("ai")}>📊 Analyze My Chart</button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div style={s.main}>

        {/* DASHBOARD TAB */}
        {activeTab === "dashboard" && (
          <>
            <div style={s.header}>
              <div><div style={s.headerTitle}>Trade Examples</div><div style={s.headerSub}>Real market scenarios showing how the system works in different conditions.</div></div>
              <div style={s.dateChip}>📅 {currentDate}</div>
            </div>
            <div style={s.content}>
              <div style={s.statsGrid}>
                <div style={s.statCard}><div style={s.statLabel}>Total Trades</div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}><div><div style={s.statValue()}>{trades.length}</div><div style={s.statSub}>This Period</div></div><Sparkline data={[800,820,810,840,850,870,860,890,910]} color="#3b82f6" /></div></div>
                <div style={s.statCard}><div style={s.statLabel}>Win Rate</div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div><div style={s.statValue("#22c55e")}>{winRate}%</div><div style={s.statSub}>{wins} Wins / {trades.length} Trades</div></div><DonutChart wins={wins} losses={losses} breakeven={breakeven} total={trades.length} /></div></div>
                <div style={s.statCard}><div style={s.statLabel}>Total Pips</div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}><div><div style={{ ...s.statValue(totalPips >= 0 ? "#22c55e" : "#ef4444"), fontSize: 28 }}>{totalPips >= 0 ? "+" : ""}{totalPips}</div><div style={s.statSub}>Net Profit (Pips)</div></div><div style={{ display: "flex", alignItems: "flex-end", gap: 3 }}>{[3,5,4,7,6,8,7,9].map((h,i) => <div key={i} style={{ width: 5, height: h * 3, background: i > 4 ? "#22c55e" : "#1e3a5f", borderRadius: 2 }} />)}</div></div></div>
                <div style={s.statCard}><div style={s.statLabel}>Profit Factor</div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}><div><div style={s.statValue("#a855f7")}>{profitFactor}</div><div style={s.statSub}>Excellent</div></div><Sparkline data={[1,1.2,1.1,1.4,1.5,1.6,1.75]} color="#a855f7" /></div></div>
                <div style={s.statCard}><div style={s.statLabel}>Account Risk</div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div><div style={s.statValue("#f59e0b")}>1.2%</div><div style={s.statSub}>Per Trade (Avg)</div></div><div style={{ fontSize: 32 }}>🛡️</div></div></div>
              </div>

              <div style={s.section}>
                <div style={s.sectionHeader}><div style={s.sectionTitle}>Trade Examples</div><button style={s.addBtn} onClick={() => setShowTradeForm(true)}>+ Add Trade</button></div>
                <div style={{ overflowX: "auto" }}>
                  <table style={s.table}>
                    <thead><tr>{["#","Pair","Type","Setup","Entry","Stop Loss","Take Profit","Risk:Reward","Result","Pips","AI Insight",""].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
                    <tbody>
                      {trades.map((t, i) => (
                        <tr key={t.id} style={{ background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.01)" }}>
                          <td style={s.td}><div style={{ width: 24, height: 24, borderRadius: "50%", background: "#1e3a5f", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600, color: "#3b82f6" }}>{i + 1}</div></td>
                          <td style={s.td}><div style={{ display: "flex", alignItems: "center", gap: 6 }}><span>{t.flag1}{t.flag2}</span><span style={{ fontWeight: 600, color: "#e2e8f0" }}>{t.pair}</span></div></td>
                          <td style={s.td}><span style={s.badge(t.type)}>{t.type} {t.type === "BUY" ? "↑" : "↓"}</span></td>
                          <td style={s.td}><div style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ color: "#64748b" }}>📈</span>{t.setup}</div></td>
                          <td style={{ ...s.td, color: "#e2e8f0", fontWeight: 500 }}>{t.entry}</td>
                          <td style={{ ...s.td, color: "#ef4444" }}>{t.sl}</td>
                          <td style={{ ...s.td, color: "#22c55e" }}>{t.tp}</td>
                          <td style={{ ...s.td, color: "#94a3b8" }}>{t.rr}</td>
                          <td style={s.td}><span style={s.badge(t.result)}>{t.result}</span></td>
                          <td style={s.td}><span style={t.pips > 0 ? s.pipPos : t.pips < 0 ? s.pipNeg : s.pipZero}>{t.pips > 0 ? "+" : ""}{t.pips}</span></td>
                          <td style={s.td}><div style={s.insightText}>{t.insight}</div></td>
                          <td style={s.td}><button style={s.editBtn} onClick={() => openEdit(t)}>✏️</button><button style={s.deleteBtn} onClick={() => deleteTrade(t.id)}>🗑</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={s.bottomGrid}>
                <div style={{ ...s.section, marginBottom: 0 }}>
                  <div style={s.sectionHeader}><div style={s.sectionTitle}>Equity Curve</div></div>
                  <div style={{ padding: "16px 20px 20px" }}>
                    <MiniEquityCurve trades={trades} />
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>{["May 15","May 16","May 17","May 20","May 21","May 22"].map(l => <span key={l} style={{ fontSize: 10, color: "#334155" }}>{l}</span>)}</div>
                  </div>
                </div>
                <div style={{ ...s.section, marginBottom: 0 }}>
                  <div style={s.sectionHeader}><div style={s.sectionTitle}>Performance Summary</div></div>
                  <div style={{ padding: "16px 20px" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      {[{ label: "Total Pips", value: "+" + totalPips, color: "#22c55e" },{ label: "Winning Trades", value: wins, color: "#22c55e" },{ label: "Losing Trades", value: losses, color: "#ef4444" },{ label: "Breakeven", value: breakeven, color: "#f59e0b" },{ label: "Best Trade", value: "+" + bestTrade + " Pips", color: "#22c55e" },{ label: "Worst Trade", value: worstTrade + " Pips", color: "#ef4444" },{ label: "Avg. Win", value: "+" + avgWin + " Pips", color: "#22c55e" },{ label: "Avg. Loss", value: avgLoss + " Pips", color: "#ef4444" }].map(({ label, value, color }) => (
                        <div key={label} style={{ textAlign: "center" }}><div style={{ fontSize: 18, fontWeight: 700, color }}>{value}</div><div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{label}</div></div>
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ ...s.section, marginBottom: 0 }}>
                  <div style={s.sectionHeader}><div style={s.sectionTitle}>Trades Breakdown</div></div>
                  <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 20 }}>
                    <DonutChart wins={wins} losses={losses} breakeven={breakeven} total={trades.length} />
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {[{ color: "#22c55e", label: "Wins: " + wins + " (" + winRate + "%)" },{ color: "#ef4444", label: "Losses: " + losses + " (" + Math.round((losses / trades.length) * 100) + "%)" },{ color: "#f59e0b", label: "Breakeven: " + breakeven + " (" + Math.round((breakeven / trades.length) * 100) + "%)" }].map(({ color, label }) => (
                        <div key={label} style={{ display: "flex", alignItems: "center", gap: 8 }}><div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} /><span style={{ fontSize: 12, color: "#94a3b8" }}>{label}</span></div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 16, padding: "12px 16px", background: "#0d1526", border: "1px solid #1e293b", borderRadius: 8, fontSize: 12, color: "#475569" }}>ℹ️ These examples are for demonstration purposes. Results are not guaranteed.</div>
            </div>
          </>
        )}

        {/* TRADE JOURNAL TAB */}
        {activeTab === "journal" && (
          <>
            <div style={s.header}>
              <div><div style={s.headerTitle}>Trade Journal</div><div style={s.headerSub}>Track, review and learn from every trade you take.</div></div>
              <button style={s.addBtn} onClick={() => setShowTradeForm(true)}>+ Log New Trade</button>
            </div>
            <div style={s.content}>
              <div style={s.statsGrid}>
                {[{ label: "Total Trades", value: trades.length, color: "#fff" },{ label: "Win Rate", value: winRate + "%", color: "#22c55e" },{ label: "Total Pips", value: (totalPips > 0 ? "+" : "") + totalPips, color: totalPips >= 0 ? "#22c55e" : "#ef4444" },{ label: "Best Trade", value: "+" + bestTrade + " pips", color: "#22c55e" },{ label: "Profit Factor", value: profitFactor, color: "#a855f7" }].map(({ label, value, color }) => (
                  <div key={label} style={s.statCard}><div style={s.statLabel}>{label}</div><div style={s.statValue(color)}>{value}</div></div>
                ))}
              </div>
              <div style={s.section}>
                <div style={s.sectionHeader}><div style={s.sectionTitle}>All Trades ({trades.length})</div></div>
                <div style={{ overflowX: "auto" }}>
                  <table style={s.table}>
                    <thead><tr>{["Date","Pair","Type","Setup","Entry","SL","TP","R:R","Result","Pips","Notes","Actions"].map(h => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
                    <tbody>
                      {[...trades].reverse().map(t => (
                        <tr key={t.id}>
                          <td style={{ ...s.td, color: "#64748b", fontSize: 11 }}>{t.date}</td>
                          <td style={s.td}><span style={{ fontWeight: 600 }}>{t.flag1}{t.flag2} {t.pair}</span></td>
                          <td style={s.td}><span style={s.badge(t.type)}>{t.type}</span></td>
                          <td style={{ ...s.td, color: "#94a3b8", fontSize: 11 }}>{t.setup}</td>
                          <td style={{ ...s.td, fontWeight: 500 }}>{t.entry}</td>
                          <td style={{ ...s.td, color: "#ef4444" }}>{t.sl}</td>
                          <td style={{ ...s.td, color: "#22c55e" }}>{t.tp}</td>
                          <td style={{ ...s.td, color: "#64748b" }}>{t.rr}</td>
                          <td style={s.td}><span style={s.badge(t.result)}>{t.result}</span></td>
                          <td style={s.td}><span style={t.pips > 0 ? s.pipPos : t.pips < 0 ? s.pipNeg : s.pipZero}>{t.pips > 0 ? "+" : ""}{t.pips}</span></td>
                          <td style={{ ...s.td, fontSize: 11, color: "#64748b", maxWidth: 150 }}>{t.insight ? t.insight.substring(0, 60) + (t.insight.length > 60 ? "..." : "") : ""}</td>
                          <td style={s.td}><button style={s.editBtn} onClick={() => openEdit(t)}>✏️</button><button style={s.deleteBtn} onClick={() => deleteTrade(t.id)}>🗑</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {/* RISK CALCULATOR TAB */}
        {activeTab === "risk" && (
          <>
            <div style={s.header}><div><div style={s.headerTitle}>Risk Calculator</div><div style={s.headerSub}>Calculate precise position sizes to protect your account on every trade.</div></div></div>
            <div style={s.content}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                <div style={s.riskCard}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#fff", marginBottom: 20 }}>Position Size Calculator</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    <div><label style={{ fontSize: 12, color: "#64748b", marginBottom: 6, display: "block" }}>Account Balance ($)</label><input type="number" min="100" max="1000000" value={riskAccount} onChange={e => setRiskAccount(Number(e.target.value))} style={{ ...s.formInput, width: "100%", boxSizing: "border-box" }} /></div>
                    <div><label style={{ fontSize: 12, color: "#64748b", marginBottom: 6, display: "block" }}>Risk Per Trade: {riskPct}%</label><input type="range" min="0.1" max="5" step="0.1" value={riskPct} onChange={e => setRiskPct(Number(e.target.value))} style={{ width: "100%", accentColor: "#3b82f6" }} /></div>
                    <div><label style={{ fontSize: 12, color: "#64748b", marginBottom: 6, display: "block" }}>Stop Loss: {riskSL} pips</label><input type="range" min="5" max="200" step="1" value={riskSL} onChange={e => setRiskSL(Number(e.target.value))} style={{ width: "100%", accentColor: "#3b82f6" }} /></div>
                    <div><label style={{ fontSize: 12, color: "#64748b", marginBottom: 6, display: "block" }}>Currency Pair</label><select style={s.formSelect} value={riskPair} onChange={e => setRiskPair(e.target.value)}>{PAIRS.map(p => <option key={p}>{p}</option>)}</select></div>
                  </div>
                  <div style={s.riskResult}>
                    <div style={{ fontSize: 12, color: "#64748b", marginBottom: 12, textTransform: "uppercase", letterSpacing: 0.5 }}>Results</div>
                    <div style={s.riskResultGrid}>
                      <div style={s.riskResultItem}><div style={s.riskResultValue}>{lotSize}</div><div style={s.riskResultLabel}>Lot Size</div></div>
                      <div style={s.riskResultItem}><div style={{ ...s.riskResultValue, color: "#ef4444" }}>${dollarRisk}</div><div style={s.riskResultLabel}>$ at Risk</div></div>
                      <div style={s.riskResultItem}><div style={{ ...s.riskResultValue, color: "#22c55e" }}>${(dollarRisk * 2).toFixed(2)}</div><div style={s.riskResultLabel}>1:2 Target</div></div>
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div style={s.riskCard}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#fff", marginBottom: 16 }}>Risk Management Rules</div>
                    {[{ icon: "🎯", title: "Max Risk Per Trade", value: "1-2% of account", color: "#3b82f6" },{ icon: "⚖️", title: "Minimum R:R Ratio", value: "1:2 (always)", color: "#22c55e" },{ icon: "🛑", title: "Daily Loss Limit", value: "3-5% of account", color: "#ef4444" },{ icon: "📊", title: "Max Open Trades", value: "3-5 simultaneous", color: "#f59e0b" },{ icon: "🔄", title: "Correlation Rule", value: "Avoid same-direction pairs", color: "#a855f7" }].map(({ icon, title, value, color }) => (
                      <div key={title} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #1e293b" }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{icon}</div>
                        <div><div style={{ fontSize: 12, color: "#94a3b8" }}>{title}</div><div style={{ fontSize: 13, fontWeight: 600, color }}>{value}</div></div>
                      </div>
                    ))}
                  </div>
                  <div style={{ ...s.riskCard, background: "rgba(59,130,246,0.05)", border: "1px solid rgba(59,130,246,0.2)" }}>
                    <div style={{ fontSize: 12, color: "#3b82f6", fontWeight: 600, marginBottom: 8 }}>✦ AI Risk Tip</div>
                    <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.6 }}>At {riskPct}% risk with a 1:2 R:R, you need only a {Math.round(100 / (1 + 2))}% win rate to break even. Your current {winRate}% win rate gives you a strong mathematical edge.</div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* AI ASSISTANT TAB — UPGRADED WITH IMAGE ANALYSIS */}
        {activeTab === "ai" && (
          <>
            <div style={s.header}>
              <div>
                <div style={s.headerTitle}>AI Chart Analyst</div>
                <div style={s.headerSub}>Upload your MT4/MT5 chart screenshot — get full trade analysis with Entry, SL & TP.</div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: 20, padding: "6px 14px", fontSize: 11, color: "#22c55e", display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e" }} />
                  AI Online
                </div>
              </div>
            </div>

            <div style={{ margin: "16px 28px 0", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
              {[
                { icon: "📸", label: "Upload chart for analysis", prompt: "Please analyze this chart and give me the best trade setup with exact entry, stop loss and take profit levels." },
                { icon: "📊", label: "Identify the trend direction", prompt: "What is the current trend direction and market structure on this chart? Is it bullish, bearish, or ranging?" },
                { icon: "🎯", label: "Find key support & resistance", prompt: "Identify all key support and resistance levels on this chart and tell me which ones are most significant." },
                { icon: "💡", label: "What setup is forming?", prompt: "What price action setup or candlestick pattern is forming on this chart? Is it a high probability trade?" },
              ].map(q => (
                <button key={q.label} style={{ background: "#0d1526", border: "1px solid #1e293b", borderRadius: 10, padding: "12px", fontSize: 11, color: "#94a3b8", cursor: "pointer", textAlign: "left", lineHeight: 1.5, transition: "border-color 0.2s" }}
                  onClick={() => setAiInput(q.prompt)}>
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{q.icon}</div>
                  {q.label}
                </button>
              ))}
            </div>

            <div style={{ margin: "16px 28px", display: "flex", flexDirection: "column", height: "calc(100vh - 280px)", minHeight: 400 }}>
              {/* CHAT MESSAGES */}
              <div style={{ flex: 1, overflow: "auto", background: "#020817", borderRadius: "12px 12px 0 0", border: "1px solid #1e293b", borderBottom: "none", padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
                {aiMessages.map((m, i) => (
                  <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
                    {m.role === "assistant" && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                        <div style={{ width: 24, height: 24, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>✦</div>
                        <span style={{ fontSize: 11, color: "#3b82f6", fontWeight: 600 }}>AI CHART ANALYST</span>
                      </div>
                    )}
                    {/* Image previews in user message */}
                    {m.imagePreviews && m.imagePreviews.length > 0 && (
                      <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                        {m.imagePreviews.map((img, idx) => (
                          <div key={idx} style={{ borderRadius: 8, overflow: "hidden", border: "1px solid #334155", width: 140 }}>
                            <img src={img.preview} alt={img.label} style={{ width: "100%", height: 80, objectFit: "cover", display: "block" }} />
                            <div style={{ background: "#1e293b", padding: "4px 8px", fontSize: 10, color: "#3b82f6", fontWeight: 600 }}>📊 {img.label}</div>
                          </div>
                        ))}
                      </div>
                    )}
                    <div style={{
                      maxWidth: "80%", padding: "12px 16px", borderRadius: m.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px",
                      background: m.role === "user" ? "#1e3a5f" : "#0d1526",
                      border: m.role === "assistant" ? "1px solid #1e293b" : "none",
                      fontSize: 13, color: "#e2e8f0", lineHeight: 1.7, whiteSpace: "pre-wrap"
                    }}>
                      {m.content}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <div style={{ width: 24, height: 24, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>✦</div>
                    <div style={{ background: "#0d1526", border: "1px solid #1e293b", borderRadius: "14px 14px 14px 4px", padding: "12px 16px" }}>
                      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                        {[0, 0.2, 0.4].map(d => <div key={d} style={{ width: 8, height: 8, borderRadius: "50%", background: "#3b82f6", animation: "pulse 1.2s ease-in-out infinite", animationDelay: d + "s" }} />)}
                        <span style={{ fontSize: 12, color: "#64748b", marginLeft: 6 }}>Analyzing chart...</span>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* MULTI-IMAGE PREVIEW STRIP */}
              {uploadedImages.length > 0 && (
                <div style={{ background: "#0d1526", borderLeft: "1px solid #1e293b", borderRight: "1px solid #1e293b", padding: "10px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <span style={{ fontSize: 11, color: "#3b82f6", fontWeight: 600 }}>📊 {uploadedImages.length}/3 chart{uploadedImages.length > 1 ? "s" : ""} ready</span>
                    {uploadedImages.length < 3 && <span style={{ fontSize: 11, color: "#475569" }}>· Add more for multi-timeframe analysis</span>}
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {uploadedImages.map((img, idx) => (
                      <div key={idx} style={{ position: "relative", borderRadius: 8, overflow: "hidden", border: "1px solid #334155", flexShrink: 0 }}>
                        <img src={img.preview} alt={img.label} style={{ height: 60, width: 90, objectFit: "cover", display: "block" }} />
                        <div style={{ background: "#1e293b", padding: "3px 8px", fontSize: 10, color: "#3b82f6", fontWeight: 600, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span>{img.label}</span>
                          <button onClick={() => removeImage(idx)} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 11, padding: 0, marginLeft: 6 }}>✕</button>
                        </div>
                      </div>
                    ))}
                    {uploadedImages.length < 3 && (
                      <div onClick={() => fileInputRef.current.click()} style={{ height: 78, width: 90, borderRadius: 8, border: "2px dashed #334155", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", gap: 4 }}>
                        <span style={{ fontSize: 18, color: "#475569" }}>+</span>
                        <span style={{ fontSize: 9, color: "#475569", textAlign: "center", lineHeight: 1.3 }}>Add<br/>{TF_LABELS[uploadedImages.length]}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* INPUT BAR */}
              <div style={{ background: "#0d1526", border: "1px solid #1e293b", borderTop: "1px solid #334155", borderRadius: "0 0 12px 12px", padding: "12px 16px" }}>
                <div
                  ref={dropZoneRef}
                  onDragOver={e => e.preventDefault()}
                  onDrop={handleDrop}
                  style={{ display: "flex", gap: 10, alignItems: "flex-end" }}
                >
                  <div style={{ flex: 1 }}>
                    <textarea
                      style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#e2e8f0", outline: "none", resize: "none", boxSizing: "border-box", fontFamily: "inherit", lineHeight: 1.5, minHeight: 44, maxHeight: 120 }}
                      placeholder={uploadedImages.length > 0 ? `${uploadedImages.length} chart${uploadedImages.length > 1 ? "s" : ""} ready! Add more or press Analyze...` : "Upload chart(s) or type your trading question..."}
                      value={aiInput}
                      rows={1}
                      onChange={e => setAiInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendAiMessage(); } }}
                    />
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={handleFileInput} />
                  <button
                    onClick={() => fileInputRef.current.click()}
                    disabled={uploadedImages.length >= 3}
                    title={uploadedImages.length >= 3 ? "Max 3 charts" : "Upload chart screenshot(s)"}
                    style={{ background: uploadedImages.length > 0 ? "rgba(34,197,94,0.15)" : "#1e293b", border: uploadedImages.length > 0 ? "1px solid rgba(34,197,94,0.4)" : "1px solid #334155", borderRadius: 8, padding: "10px 14px", color: uploadedImages.length > 0 ? "#22c55e" : uploadedImages.length >= 3 ? "#334155" : "#94a3b8", fontSize: 18, cursor: uploadedImages.length >= 3 ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", height: 44, position: "relative" }}
                  >
                    📎
                    {uploadedImages.length > 0 && <span style={{ position: "absolute", top: -4, right: -4, background: "#22c55e", color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{uploadedImages.length}</span>}
                  </button>
                  <button
                    onClick={sendAiMessage}
                    disabled={aiLoading || (!aiInput.trim() && uploadedImages.length === 0)}
                    style={{ background: aiLoading || (!aiInput.trim() && uploadedImages.length === 0) ? "#1e293b" : "#3b82f6", border: "none", borderRadius: 8, padding: "10px 20px", color: aiLoading || (!aiInput.trim() && uploadedImages.length === 0) ? "#475569" : "#fff", fontSize: 13, cursor: aiLoading || (!aiInput.trim() && uploadedImages.length === 0) ? "not-allowed" : "pointer", fontWeight: 600, height: 44, whiteSpace: "nowrap" }}
                  >
                    {aiLoading ? "..." : "Analyze ↗"}
                  </button>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                  <div style={{ fontSize: 11, color: "#334155" }}>📎 Upload up to 3 charts (H4 + H1 + M15) · Drag & drop · Enter to send</div>
                  <div style={{ fontSize: 11, color: "#334155" }}>Powered by Claude AI</div>
                </div>
              </div>
            </div>
            <style>{`@keyframes pulse { 0%,100%{opacity:0.3;transform:scale(0.8)} 50%{opacity:1;transform:scale(1)} }`}</style>
          </>
        )}

        {/* PERFORMANCE TAB */}
        {activeTab === "performance" && (
          <>
            <div style={s.header}><div><div style={s.headerTitle}>Performance Analytics</div><div style={s.headerSub}>Deep dive into your trading statistics and identify areas to improve.</div></div></div>
            <div style={s.content}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
                {[{ label: "Win Rate", value: winRate + "%", color: "#22c55e", icon: "🎯" },{ label: "Profit Factor", value: profitFactor, color: "#a855f7", icon: "⚡" },{ label: "Total Pips", value: (totalPips >= 0 ? "+" : "") + totalPips, color: totalPips >= 0 ? "#22c55e" : "#ef4444", icon: "📈" },{ label: "Avg Win/Loss", value: avgLoss ? (Math.abs(avgWin / Math.abs(avgLoss)).toFixed(1) + "x") : "N/A", color: "#3b82f6", icon: "⚖️" }].map(({ label, value, color, icon }) => (
                  <div key={label} style={s.statCard}><div style={{ display: "flex", justifyContent: "space-between" }}><div style={s.statLabel}>{label}</div><span style={{ fontSize: 20 }}>{icon}</span></div><div style={s.statValue(color)}>{value}</div></div>
                ))}
              </div>
              <div style={s.perfGrid}>
                <div style={s.section}>
                  <div style={s.sectionHeader}><div style={s.sectionTitle}>Results Breakdown</div></div>
                  <div style={{ padding: 20 }}>
                    {[{ label: "Wins", count: wins, color: "#22c55e" },{ label: "Losses", count: losses, color: "#ef4444" },{ label: "Breakeven", count: breakeven, color: "#f59e0b" }].map(({ label, count, color }) => (
                      <div key={label} style={{ marginBottom: 16 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}><span style={{ fontSize: 12, color: "#94a3b8" }}>{label}</span><span style={{ fontSize: 12, color, fontWeight: 600 }}>{count} ({Math.round((count / trades.length) * 100)}%)</span></div>
                        <div style={{ height: 6, background: "#1e293b", borderRadius: 3, overflow: "hidden" }}><div style={{ height: "100%", width: (count / trades.length * 100) + "%", background: color, borderRadius: 3 }} /></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={s.section}>
                  <div style={s.sectionHeader}><div style={s.sectionTitle}>Setup Performance</div></div>
                  <div style={{ padding: 20 }}>
                    {Object.entries(trades.reduce((acc, t) => { if (!acc[t.setup]) acc[t.setup] = { wins: 0, total: 0, pips: 0 }; acc[t.setup].total++; acc[t.setup].pips += t.pips; if (t.result === "WIN") acc[t.setup].wins++; return acc; }, {})).map(([setup, data]) => (
                      <div key={setup} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #1e293b" }}>
                        <div style={{ fontSize: 12, color: "#94a3b8" }}>{setup}</div>
                        <div style={{ display: "flex", gap: 12 }}><span style={{ fontSize: 11, color: "#64748b" }}>{data.total} trades</span><span style={{ fontSize: 12, color: data.pips >= 0 ? "#22c55e" : "#ef4444", fontWeight: 600 }}>{data.pips >= 0 ? "+" : ""}{data.pips} pips</span></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={s.section}>
                  <div style={s.sectionHeader}><div style={s.sectionTitle}>Pair Performance</div></div>
                  <div style={{ padding: 20 }}>
                    {Object.entries(trades.reduce((acc, t) => { if (!acc[t.pair]) acc[t.pair] = { wins: 0, total: 0, pips: 0 }; acc[t.pair].total++; acc[t.pair].pips += t.pips; if (t.result === "WIN") acc[t.pair].wins++; return acc; }, {})).map(([pair, data]) => (
                      <div key={pair} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #1e293b" }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0" }}>{pair}</div>
                        <div style={{ display: "flex", gap: 12 }}><span style={{ fontSize: 11, color: "#22c55e" }}>{Math.round((data.wins / data.total) * 100)}% WR</span><span style={{ fontSize: 12, color: data.pips >= 0 ? "#22c55e" : "#ef4444", fontWeight: 600 }}>{data.pips >= 0 ? "+" : ""}{data.pips}p</span></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={s.section}>
                  <div style={s.sectionHeader}><div style={s.sectionTitle}>Key Metrics</div></div>
                  <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
                    {[{ label: "Best Trade", value: "+" + bestTrade + " pips", color: "#22c55e" },{ label: "Worst Trade", value: worstTrade + " pips", color: "#ef4444" },{ label: "Average Win", value: "+" + avgWin + " pips", color: "#22c55e" },{ label: "Average Loss", value: avgLoss + " pips", color: "#ef4444" },{ label: "Expectancy", value: ((winRate / 100 * avgWin) + ((1 - winRate / 100) * avgLoss)).toFixed(1) + " pips", color: "#3b82f6" },{ label: "Profit Factor", value: profitFactor, color: "#a855f7" }].map(({ label, value, color }) => (
                      <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #1e293b" }}><span style={{ fontSize: 12, color: "#64748b" }}>{label}</span><span style={{ fontSize: 13, fontWeight: 600, color }}>{value}</span></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* CHECKLIST TAB */}
        {activeTab === "checklist" && (
          <>
            <div style={s.header}>
              <div><div style={s.headerTitle}>Pre-Trade Checklist</div><div style={s.headerSub}>Complete this before every trade to eliminate impulsive decisions.</div></div>
              <div style={{ ...s.dateChip, background: checkScore >= 8 ? "rgba(34,197,94,0.15)" : checkScore >= 5 ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)", color: checkScore >= 8 ? "#22c55e" : checkScore >= 5 ? "#f59e0b" : "#ef4444", border: "1px solid " + (checkScore >= 8 ? "rgba(34,197,94,0.3)" : checkScore >= 5 ? "rgba(245,158,11,0.3)" : "rgba(239,68,68,0.3)") }}>
                ✓ {checkScore}/{CHECKLIST_ITEMS.length} {checkScore >= 8 ? "— Ready!" : checkScore >= 5 ? "— Almost" : "— Not Ready"}
              </div>
            </div>
            <div style={s.content}>
              <div style={{ maxWidth: 700 }}>
                <div style={{ ...s.riskCard, marginBottom: 16, background: checkScore >= 8 ? "rgba(34,197,94,0.05)" : "rgba(245,158,11,0.05)", border: "1px solid " + (checkScore >= 8 ? "rgba(34,197,94,0.2)" : "rgba(245,158,11,0.2)") }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <div style={{ fontSize: 36, fontWeight: 700, color: checkScore >= 8 ? "#22c55e" : "#f59e0b" }}>{Math.round((checkScore / CHECKLIST_ITEMS.length) * 100)}%</div>
                    <div><div style={{ fontSize: 14, fontWeight: 600, color: "#fff" }}>{checkScore >= 8 ? "✅ Ready to Execute" : checkScore >= 5 ? "⚠️ Review Remaining Items" : "🛑 Do Not Trade Yet"}</div><div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{checkScore >= 8 ? "All checks passed. Place this trade with confidence." : "Complete all items before placing any trade."}</div></div>
                    <button style={{ marginLeft: "auto", ...s.cancelBtn }} onClick={() => setCheckedItems({})}>Reset</button>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {CHECKLIST_ITEMS.map(item => (
                    <div key={item.id} style={s.checkItem(checkedItems[item.id])} onClick={() => toggleCheck(item.id)}>
                      <div style={s.checkBox(checkedItems[item.id])}>{checkedItems[item.id] && <span style={{ color: "#fff", fontSize: 12 }}>✓</span>}</div>
                      <div style={s.checkText(checkedItems[item.id])}>{item.text}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 20, padding: 16, background: "rgba(59,130,246,0.05)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 10 }}>
                  <div style={{ fontSize: 12, color: "#3b82f6", fontWeight: 600, marginBottom: 6 }}>✦ AI Smart Trading Rule</div>
                  <div style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.6 }}>Never skip the checklist. Every impulsive trade that skips this process is a random bet, not a structured trade. Discipline is what separates consistently profitable traders from losing traders.</div>
                </div>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}

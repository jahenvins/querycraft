import { useState } from "react";
import {
  Database,
  CodeXml,
  Sparkles,
  Copy,
  Check,
  Loader2,
  ChevronDown,
  Table2,
  Zap,
  Cloud,
} from "lucide-react";
import { generateSql, type GenerateSqlResponse } from "./api";

const DIALECTS = ["SQL Server", "PostgreSQL", "MySQL", "SQLite"] as const;
type Dialect = (typeof DIALECTS)[number];

const EXAMPLES = [
  "Top 5 customers by revenue",
  "Pending orders older than 7 days",
  "Active users by country",
  "Monthly sales summary",
  "Users signed up this week",
];

const FONT = "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif";
const MONO = "'JetBrains Mono', 'Fira Code', 'Consolas', monospace";

/* ── Yellow / Orange palette ── */
const C = {
  bg: "#FFFBF3",
  panel: "#FFFFFF",
  line: "#F3E6CE",
  lineSoft: "#F8EFDD",
  ink: "#2A1E0B",
  sub: "#8A6F45",
  faint: "#C4A874",
  orange: "#F97316",
  orangeSoft: "#FFF1E6",
  orangeLine: "#FBD8B8",
  yellow: "#F5B400",
  yellowSoft: "#FFF6D8",
  yellowLine: "#FBE39C",
  green: "#16A34A",
  greenSoft: "#EAF7EE",
};

export default function App() {
  const [description, setDescription] = useState("");
  const [tableHint, setTableHint] = useState("");
  const [dialect, setDialect] = useState<Dialect>("SQL Server");
  const [result, setResult] = useState<GenerateSqlResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!description.trim() || loading) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await generateSql({
        description: description.trim(),
        tableHint: tableHint.trim() || undefined,
        dialect,
      });
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") handleGenerate();
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: C.bg, fontFamily: FONT }}
    >
      {/* ── Navbar ── */}
      <header
        className="flex items-center justify-between px-4 sm:px-7 shrink-0 sticky top-0 z-10"
        style={{
          height: 66,
          borderBottom: `1px solid ${C.line}`,
          background: "rgba(255,251,243,0.85)",
          backdropFilter: "blur(10px)",
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="flex items-center justify-center rounded-2xl shrink-0"
            style={{
              width: 38,
              height: 38,
              background: `linear-gradient(140deg, ${C.orange} 0%, ${C.yellow} 100%)`,
              boxShadow: "0 6px 16px rgba(249,115,22,0.30)",
            }}
          >
            <Cloud size={19} color="#FFFFFF" fill="rgba(255,255,255,0.25)" />
          </div>
          <span
            className="truncate"
            style={{ fontSize: 19, fontWeight: 800, color: C.ink, letterSpacing: "-0.4px" }}
          >
            QueryCraft
          </span>
          <span
            className="rounded-full px-2.5 py-1 shrink-0 hidden xs:inline-block"
            style={{ fontSize: 10.5, color: "#9A5A00", background: C.orangeSoft, border: `1px solid ${C.orangeLine}`, letterSpacing: "0.7px", fontWeight: 700 }}
          >
            AI · SQL
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div
            className="hidden sm:flex items-center gap-1.5 rounded-full px-3 py-1.5"
            style={{ background: C.greenSoft, fontSize: 12, color: C.green, fontWeight: 700 }}
          >
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#22C55E", display: "inline-block", boxShadow: "0 0 0 3px rgba(34,197,94,0.18)" }} />
            qwen2.5:3b
          </div>
          <a
            href="https://github.com/jahenvins/querycraft"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center rounded-full shrink-0"
            style={{ width: 38, height: 38, color: C.sub, border: `1px solid ${C.line}`, background: C.panel }}
          >
            <CodeXml size={15} />
          </a>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="flex flex-1 flex-col lg:flex-row gap-4 sm:gap-5 p-4 sm:p-6">

        {/* LEFT — Input panel */}
        <div
          className="flex flex-col w-full lg:w-[420px] shrink-0 rounded-3xl overflow-hidden"
          style={{ border: `1px solid ${C.line}`, background: C.panel, boxShadow: "0 12px 34px rgba(120,80,20,0.07)" }}
        >
          <div
            className="px-6 flex items-center gap-2 shrink-0"
            style={{ height: 52, borderBottom: `1px solid ${C.lineSoft}` }}
          >
            <Zap size={14} color={C.orange} fill={C.orange} />
            <span style={{ fontSize: 12, color: C.ink, letterSpacing: "0.9px", fontWeight: 700 }}>
              QUERY BUILDER
            </span>
          </div>

          {/* Dialect */}
          <div
            className="px-6 flex items-center justify-between shrink-0"
            style={{ minHeight: 58, borderBottom: `1px solid ${C.lineSoft}` }}
          >
            <span style={{ fontSize: 13, color: C.sub, fontWeight: 600 }}>Dialect</span>
            <div className="relative">
              <select
                value={dialect}
                onChange={(e) => setDialect(e.target.value as Dialect)}
                style={{
                  appearance: "none",
                  background: C.orangeSoft,
                  border: `1px solid ${C.orangeLine}`,
                  color: C.orange,
                  fontSize: 13,
                  fontWeight: 700,
                  fontFamily: FONT,
                  borderRadius: 10,
                  padding: "9px 32px 9px 13px",
                  cursor: "pointer",
                  outline: "none",
                }}
              >
                {DIALECTS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <ChevronDown
                size={13}
                color={C.orange}
                style={{ position: "absolute", right: 11, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
              />
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col" style={{ borderBottom: `1px solid ${C.lineSoft}` }}>
            <span className="px-6 pt-4 pb-1" style={{ fontSize: 11, color: C.faint, letterSpacing: "0.7px", fontWeight: 700 }}>
              DESCRIBE YOUR QUERY
            </span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Get all users who signed up in the last 30 days"
              rows={5}
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                resize: "none",
                color: C.ink,
                fontSize: 15,
                fontFamily: FONT,
                lineHeight: 1.7,
                padding: "8px 22px 16px",
                width: "100%",
              }}
            />
          </div>

          {/* Table hints */}
          <div
            className="px-6 flex items-center gap-2.5 shrink-0"
            style={{ minHeight: 54, borderBottom: `1px solid ${C.lineSoft}` }}
          >
            <Table2 size={14} color={C.faint} className="shrink-0" />
            <input
              value={tableHint}
              onChange={(e) => setTableHint(e.target.value)}
              placeholder="Table hints — users, orders, products"
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: C.sub,
                fontSize: 13,
                fontFamily: FONT,
                minWidth: 0,
              }}
            />
          </div>

          {/* Examples */}
          <div className="px-6 pt-4 pb-3" style={{ borderBottom: `1px solid ${C.lineSoft}` }}>
            <span style={{ fontSize: 11, color: C.faint, letterSpacing: "0.7px", fontWeight: 700, display: "block", marginBottom: 10 }}>
              EXAMPLES
            </span>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => { setDescription(ex); setResult(null); setError(null); }}
                  style={{
                    fontSize: 12.5,
                    color: C.orange,
                    fontFamily: FONT,
                    border: `1px solid ${C.orangeLine}`,
                    background: C.orangeSoft,
                    borderRadius: 20,
                    padding: "6px 13px",
                    cursor: "pointer",
                    fontWeight: 600,
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) => {
                    const b = e.currentTarget as HTMLButtonElement;
                    b.style.color = "#9A5A00";
                    b.style.borderColor = C.yellowLine;
                    b.style.background = C.yellowSoft;
                  }}
                  onMouseLeave={(e) => {
                    const b = e.currentTarget as HTMLButtonElement;
                    b.style.color = C.orange;
                    b.style.borderColor = C.orangeLine;
                    b.style.background = C.orangeSoft;
                  }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Generate */}
          <div className="px-6 py-5 shrink-0">
            <button
              onClick={handleGenerate}
              disabled={loading || !description.trim()}
              style={{
                width: "100%",
                height: 50,
                borderRadius: 12,
                border: "none",
                fontFamily: FONT,
                background: description.trim() && !loading
                  ? `linear-gradient(135deg, ${C.orange} 0%, ${C.yellow} 100%)`
                  : "#F1EADC",
                color: description.trim() && !loading ? "#FFFFFF" : C.faint,
                fontSize: 14.5,
                fontWeight: 700,
                cursor: description.trim() && !loading ? "pointer" : "not-allowed",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "all 0.15s",
                letterSpacing: "0.1px",
                boxShadow: description.trim() && !loading ? "0 8px 20px rgba(249,115,22,0.32)" : "none",
              }}
            >
              {loading ? (
                <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />Generating…</>
              ) : (
                <><Sparkles size={16} />Generate SQL</>
              )}
            </button>
            <p style={{ textAlign: "center", fontSize: 10.5, color: C.faint, marginTop: 10, letterSpacing: "0.5px", fontWeight: 700 }}>
              ⌘ + ENTER TO RUN
            </p>
          </div>
        </div>

        {/* RIGHT — Output panel */}
        <div
          className="flex flex-col flex-1 min-w-0 rounded-3xl"
          style={{ background: C.panel, border: `1px solid ${C.line}`, boxShadow: "0 12px 34px rgba(120,80,20,0.07)" }}
        >
          {/* Output header */}
          <div
            className="px-5 sm:px-7 flex items-center justify-between shrink-0 flex-wrap gap-2"
            style={{ minHeight: 56, borderBottom: `1px solid ${C.lineSoft}` }}
          >
            <div className="flex items-center gap-2.5">
              <Database size={15} color={C.orange} />
              <span style={{ fontSize: 12, color: C.ink, letterSpacing: "0.9px", fontWeight: 700 }}>
                GENERATED SQL
              </span>
              {result && (
                <span
                  className="rounded-full px-2.5 py-0.5"
                  style={{ fontSize: 11, color: C.green, background: C.greenSoft, fontWeight: 700 }}
                >
                  ready
                </span>
              )}
            </div>
            {result && (
              <button
                onClick={handleCopy}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12,
                  fontWeight: 700,
                  fontFamily: FONT,
                  color: copied ? C.green : C.orange,
                  background: copied ? C.greenSoft : C.orangeSoft,
                  border: "none",
                  cursor: "pointer",
                  padding: "8px 14px",
                  borderRadius: 9,
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
          </div>

          {/* SQL body */}
          <div className="flex-1 px-5 sm:px-7 pt-6 pb-6">
            {!result && !error && !loading && (
              <div className="flex flex-col items-center justify-center text-center py-16">
                <div
                  className="flex items-center justify-center rounded-3xl"
                  style={{ width: 68, height: 68, background: C.yellowSoft, border: `1px solid ${C.yellowLine}` }}
                >
                  <Sparkles size={26} color={C.yellow} />
                </div>
                <p style={{ color: C.sub, fontSize: 14.5, marginTop: 15, fontWeight: 600 }}>
                  Your SQL will appear here
                </p>
                <p style={{ color: C.faint, fontSize: 12.5, marginTop: 5, fontWeight: 500 }}>
                  Describe a query on the left to begin
                </p>
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center justify-center gap-3 py-16">
                <Loader2 size={26} color={C.orange} style={{ animation: "spin 1s linear infinite" }} />
                <p style={{ color: C.sub, fontSize: 13, fontWeight: 600 }}>Generating query…</p>
              </div>
            )}

            {error && (
              <div
                className="rounded-2xl px-4 py-3.5"
                style={{ border: "1px solid #FBD5C4", background: "#FFF4EE", color: "#C43E1C", fontSize: 13.5, fontWeight: 600 }}
              >
                {error}
              </div>
            )}

            {result && (
              <>
                <div
                  style={{
                    position: "relative",
                    borderRadius: 16,
                    overflow: "hidden",
                    border: `1px solid ${C.orangeLine}`,
                    boxShadow: "0 12px 30px rgba(249,115,22,0.08)",
                  }}
                >
                  <div style={{ height: 5, background: `linear-gradient(90deg, ${C.yellow} 0%, ${C.orange} 100%)` }} />
                  <div style={{ overflowX: "auto" }}>
                    <pre
                      style={{
                        background: "#FFFCF5",
                        padding: "22px 24px",
                        color: C.ink,
                        fontSize: 14.5,
                        fontFamily: MONO,
                        lineHeight: 1.8,
                        whiteSpace: "pre",
                        margin: 0,
                      }}
                    >
                      {result.sql}
                    </pre>
                  </div>
                </div>

                <div
                  className="rounded-2xl px-4 py-4 mt-3 mb-4"
                  style={{ background: C.yellowSoft, border: `1px solid ${C.yellowLine}` }}
                >
                  <p style={{ fontSize: 11, color: "#B58600", letterSpacing: "0.9px", fontWeight: 700, marginBottom: 7 }}>
                    EXPLANATION
                  </p>
                  <p style={{ fontSize: 13.5, color: "#6B5A28", lineHeight: 1.7, fontWeight: 500 }}>
                    {result.explanation}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Status bar */}
          <div
            className="px-5 sm:px-7 flex items-center justify-between shrink-0 flex-wrap gap-y-1 gap-x-3"
            style={{ minHeight: 42, borderTop: `1px solid ${C.lineSoft}`, paddingTop: 9, paddingBottom: 9 }}
          >
            <div className="flex items-center gap-3 flex-wrap">
              {["ASP.NET Core 8", "Semantic Kernel", "Ollama"].map((t, i) => (
                <span key={t} className="flex items-center gap-3">
                  {i > 0 && <span style={{ fontSize: 11, color: C.line }} className="hidden xs:inline">·</span>}
                  <span style={{ fontSize: 11, color: C.faint, letterSpacing: "0.3px", fontWeight: 600 }}>{t}</span>
                </span>
              ))}
            </div>
            <span style={{ fontSize: 11, color: C.faint, fontWeight: 600 }}>QueryCraft v1.0</span>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { -webkit-text-size-adjust: 100%; }
        ::placeholder { color: #D3BE93 !important; }
        select option { background: #FFFFFF; color: #2A1E0B; }
        ::-webkit-scrollbar { width: 7px; height: 7px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #F0E2C6; border-radius: 6px; }
      `}</style>
    </div>
  );
}
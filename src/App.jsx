import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, Legend
} from "recharts";
import {
  Compass, Send, MapPin, Flag, Lock, CheckCircle2, Circle,
  MessageCircle, X, Sparkles, RefreshCw, SkipForward, ChevronRight,
  BookOpen, Layers, Target, TrendingUp, AlertCircle
} from "lucide-react";

/* ---------------------------------------------------------------
   COURSE CATALOG
   A grounded knowledge base. The model is only ever allowed to pick
   items from here when building a path, so recommendations can't
   drift into courses that don't exist.
----------------------------------------------------------------*/
const CATALOG = [
  // --- Data & AI track ---
  { id: "ds-01", title: "Statistics for Decision Making", domain: "Data Science", level: "beginner", type: "course", hours: 12, skills: { stats: 30, python: 0 }, prereq: [] },
  { id: "ds-02", title: "Python for Data Analysis", domain: "Data Science", level: "beginner", type: "course", hours: 16, skills: { python: 35, stats: 5 }, prereq: [] },
  { id: "ds-03", title: "SQL for Analysts", domain: "Data Science", level: "beginner", type: "course", hours: 8, skills: { sql: 40 }, prereq: [] },
  { id: "ds-04", title: "Exploratory Data Analysis Project", domain: "Data Science", level: "beginner", type: "project", hours: 6, skills: { python: 10, stats: 10 }, prereq: ["ds-02", "ds-01"] },
  { id: "ds-05", title: "Machine Learning Foundations", domain: "Data Science", level: "intermediate", type: "course", hours: 24, skills: { ml: 35, stats: 15, python: 10 }, prereq: ["ds-02", "ds-01"] },
  { id: "ds-06", title: "Feature Engineering & Model Evaluation", domain: "Data Science", level: "intermediate", type: "course", hours: 14, skills: { ml: 20 }, prereq: ["ds-05"] },
  { id: "ds-07", title: "Predictive Model Capstone", domain: "Data Science", level: "intermediate", type: "project", hours: 18, skills: { ml: 20, python: 10 }, prereq: ["ds-06"] },
  { id: "ds-08", title: "Deep Learning with Neural Networks", domain: "Data Science", level: "advanced", type: "course", hours: 28, skills: { ml: 25, dl: 40 }, prereq: ["ds-06"] },
  { id: "ds-09", title: "MLOps & Model Deployment", domain: "Data Science", level: "advanced", type: "course", hours: 16, skills: { ml: 10, deploy: 35 }, prereq: ["ds-07"] },
  { id: "ds-10", title: "Applied ML Assessment", domain: "Data Science", level: "advanced", type: "assessment", hours: 3, skills: { ml: 10 }, prereq: ["ds-09", "ds-08"] },

  // --- Web development track ---
  { id: "wd-01", title: "HTML & CSS Fundamentals", domain: "Web Development", level: "beginner", type: "course", hours: 10, skills: { frontend: 25 }, prereq: [] },
  { id: "wd-02", title: "JavaScript Essentials", domain: "Web Development", level: "beginner", type: "course", hours: 18, skills: { js: 35 }, prereq: ["wd-01"] },
  { id: "wd-03", title: "Responsive Landing Page Project", domain: "Web Development", level: "beginner", type: "project", hours: 6, skills: { frontend: 10, js: 10 }, prereq: ["wd-02"] },
  { id: "wd-04", title: "React Fundamentals", domain: "Web Development", level: "intermediate", type: "course", hours: 22, skills: { react: 35, js: 10 }, prereq: ["wd-02"] },
  { id: "wd-05", title: "State Management & APIs", domain: "Web Development", level: "intermediate", type: "course", hours: 14, skills: { react: 20, backend: 15 }, prereq: ["wd-04"] },
  { id: "wd-06", title: "Full-Stack To-Do App Project", domain: "Web Development", level: "intermediate", type: "project", hours: 16, skills: { react: 15, backend: 15 }, prereq: ["wd-05"] },
  { id: "wd-07", title: "Node.js & REST APIs", domain: "Web Development", level: "intermediate", type: "course", hours: 18, skills: { backend: 35 }, prereq: ["wd-02"] },
  { id: "wd-08", title: "Databases for Web Apps", domain: "Web Development", level: "intermediate", type: "course", hours: 12, skills: { backend: 20, sql: 20 }, prereq: ["wd-07"] },
  { id: "wd-09", title: "Cloud Deployment Basics", domain: "Web Development", level: "advanced", type: "course", hours: 12, skills: { deploy: 30 }, prereq: ["wd-06", "wd-08"] },
  { id: "wd-10", title: "Full-Stack Capstone Assessment", domain: "Web Development", level: "advanced", type: "assessment", hours: 4, skills: { react: 10, backend: 10 }, prereq: ["wd-09"] },

  // --- UX design track ---
  { id: "ux-01", title: "Design Thinking Foundations", domain: "UX Design", level: "beginner", type: "course", hours: 10, skills: { research: 25 }, prereq: [] },
  { id: "ux-02", title: "User Research Methods", domain: "UX Design", level: "beginner", type: "course", hours: 12, skills: { research: 30 }, prereq: ["ux-01"] },
  { id: "ux-03", title: "Wireframing & Prototyping", domain: "UX Design", level: "beginner", type: "course", hours: 14, skills: { design: 30 }, prereq: ["ux-01"] },
  { id: "ux-04", title: "Usability Testing Project", domain: "UX Design", level: "intermediate", type: "project", hours: 10, skills: { research: 15, design: 10 }, prereq: ["ux-02", "ux-03"] },
  { id: "ux-05", title: "Visual & Interaction Design", domain: "UX Design", level: "intermediate", type: "course", hours: 16, skills: { design: 30 }, prereq: ["ux-03"] },
  { id: "ux-06", title: "Design Systems", domain: "UX Design", level: "advanced", type: "course", hours: 14, skills: { design: 25, systems: 30 }, prereq: ["ux-05"] },
  { id: "ux-07", title: "Portfolio Case Study Capstone", domain: "UX Design", level: "advanced", type: "project", hours: 20, skills: { design: 15, research: 10 }, prereq: ["ux-04", "ux-06"] },

  // --- Product management track ---
  { id: "pm-01", title: "Product Management Foundations", domain: "Product Management", level: "beginner", type: "course", hours: 10, skills: { strategy: 25 }, prereq: [] },
  { id: "pm-02", title: "Market & User Research for PMs", domain: "Product Management", level: "beginner", type: "course", hours: 10, skills: { research: 20 }, prereq: ["pm-01"] },
  { id: "pm-03", title: "Roadmapping & Prioritization", domain: "Product Management", level: "intermediate", type: "course", hours: 12, skills: { strategy: 25 }, prereq: ["pm-01"] },
  { id: "pm-04", title: "Metrics & Experimentation", domain: "Product Management", level: "intermediate", type: "course", hours: 14, skills: { analytics: 30 }, prereq: ["pm-02"] },
  { id: "pm-05", title: "Product Launch Simulation Project", domain: "Product Management", level: "intermediate", type: "project", hours: 16, skills: { strategy: 15, analytics: 10 }, prereq: ["pm-03", "pm-04"] },
  { id: "pm-06", title: "Stakeholder Communication", domain: "Product Management", level: "advanced", type: "course", hours: 8, skills: { strategy: 10 }, prereq: ["pm-05"] },
  { id: "pm-07", title: "PM Case Interview Assessment", domain: "Product Management", level: "advanced", type: "assessment", hours: 4, skills: { strategy: 10 }, prereq: ["pm-06"] },

  // --- Cloud / DevOps track ---
  { id: "cl-01", title: "Cloud Computing Fundamentals", domain: "Cloud & DevOps", level: "beginner", type: "course", hours: 10, skills: { cloud: 25 }, prereq: [] },
  { id: "cl-02", title: "Linux & Command Line Basics", domain: "Cloud & DevOps", level: "beginner", type: "course", hours: 8, skills: { ops: 20 }, prereq: [] },
  { id: "cl-03", title: "Containers with Docker", domain: "Cloud & DevOps", level: "intermediate", type: "course", hours: 14, skills: { deploy: 25 }, prereq: ["cl-02"] },
  { id: "cl-04", title: "CI/CD Pipelines", domain: "Cloud & DevOps", level: "intermediate", type: "course", hours: 14, skills: { deploy: 25, ops: 15 }, prereq: ["cl-03"] },
  { id: "cl-05", title: "Infrastructure Deployment Project", domain: "Cloud & DevOps", level: "intermediate", type: "project", hours: 16, skills: { deploy: 20, cloud: 15 }, prereq: ["cl-01", "cl-04"] },
  { id: "cl-06", title: "Cloud Security Essentials", domain: "Cloud & DevOps", level: "advanced", type: "course", hours: 12, skills: { security: 30 }, prereq: ["cl-01"] },
  { id: "cl-07", title: "DevOps Capstone Assessment", domain: "Cloud & DevOps", level: "advanced", type: "assessment", hours: 4, skills: { deploy: 10, ops: 10 }, prereq: ["cl-05", "cl-06"] },
];

const SKILL_LABELS = {
  stats: "Statistics", python: "Python", sql: "SQL", ml: "Machine Learning", dl: "Deep Learning",
  deploy: "Deployment", frontend: "Frontend", js: "JavaScript", react: "React", backend: "Backend",
  research: "Research", design: "Design", systems: "Design Systems", strategy: "Strategy",
  analytics: "Analytics", cloud: "Cloud", ops: "Operations", security: "Security"
};

const DOMAINS = [...new Set(CATALOG.map(c => c.domain))];

/* ---------------------------------------------------------------
   AI CALL HELPER
----------------------------------------------------------------*/
async function askClaude(system, user, { json = true } = {}) {
  // Calls our own backend (server/index.js), which holds the Anthropic
  // API key and forwards the request. Never call api.anthropic.com
  // directly from the browser — that requires a server-side key.
  const res = await fetch("/api/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ system, user }),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  const text = data.text || "";
  if (!json) return text;
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  const arrStart = cleaned.indexOf("[");
  let candidate = cleaned;
  if (start !== -1 && (arrStart === -1 || start < arrStart)) {
    candidate = cleaned.slice(start, end + 1);
  }
  return JSON.parse(candidate);
}

/* ---------------------------------------------------------------
   HEURISTIC FALLBACKS (used only if the API call fails, so the
   prototype still works offline / without network access)
----------------------------------------------------------------*/
function heuristicProfile(text) {
  const lower = text.toLowerCase();
  const domain = DOMAINS.find(d => lower.includes(d.toLowerCase().split(" ")[0])) ||
    (lower.includes("data") || lower.includes("ml") || lower.includes("ai") ? "Data Science" :
     lower.includes("design") || lower.includes("ux") ? "UX Design" :
     lower.includes("product") ? "Product Management" :
     lower.includes("cloud") || lower.includes("devops") ? "Cloud & DevOps" : "Web Development");
  const level = lower.includes("advanced") || lower.includes("experienced") ? "intermediate"
    : lower.includes("some experience") || lower.includes("intermediate") ? "intermediate" : "beginner";
  return {
    goal: text.trim().slice(0, 140) || "Build practical, job-ready skills",
    domain, level,
    interests: [domain],
    weeklyHours: 6,
    background: "Not specified in detail; defaulting to a beginner-friendly ramp.",
  };
}

function heuristicPath(profile) {
  const domainCourses = CATALOG.filter(c => c.domain === profile.domain);
  const order = [];
  const added = new Set();
  function canAdd(c) { return c.prereq.every(p => added.has(p)); }
  let remaining = [...domainCourses];
  while (remaining.length) {
    const next = remaining.find(canAdd);
    if (!next) break;
    order.push(next);
    added.add(next.id);
    remaining = remaining.filter(c => c.id !== next.id);
  }
  const skillTargets = {};
  order.forEach(c => Object.entries(c.skills).forEach(([k, v]) => {
    skillTargets[k] = (skillTargets[k] || 0) + v;
  }));
  return {
    steps: order.map(c => ({
      courseId: c.id,
      milestone: c.type === "assessment" || c.type === "project",
      rationale: `Builds on prior steps and moves you toward your goal in ${profile.domain}.`,
    })),
    skillTargets,
  };
}

/* ---------------------------------------------------------------
   SMALL UI PRIMITIVES
----------------------------------------------------------------*/
function TypeBadge({ type }) {
  const map = {
    course: { label: "Course", color: "var(--amber)" },
    project: { label: "Project", color: "var(--moss)" },
    assessment: { label: "Assessment", color: "var(--rust)" },
  };
  const m = map[type] || map.course;
  return (
    <span style={{
      fontSize: 11, padding: "2px 8px", borderRadius: 20, border: `1px solid ${m.color}`,
      color: m.color, letterSpacing: 0.2, whiteSpace: "nowrap"
    }}>{m.label}</span>
  );
}

function Loader({ label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-muted)" }}>
      <RefreshCw size={16} className="spin" />
      <span style={{ fontSize: 14 }}>{label}</span>
    </div>
  );
}

/* ---------------------------------------------------------------
   MAIN APP
----------------------------------------------------------------*/
export default function App() {
  const [stage, setStage] = useState("intake"); // intake -> roadmap -> dashboard
  const [chatText, setChatText] = useState("");
  const [profile, setProfile] = useState(null);
  const [path, setPath] = useState(null); // { steps: [{courseId, milestone, rationale}], skillTargets }
  const [completed, setCompleted] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeNode, setActiveNode] = useState(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantMsgs, setAssistantMsgs] = useState([]);
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantLoading, setAssistantLoading] = useState(false);
  const chatEndRef = useRef(null);

  const courseById = useMemo(() => Object.fromEntries(CATALOG.map(c => [c.id, c])), []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [assistantMsgs, assistantLoading]);

  async function handleIntakeSubmit() {
    if (!chatText.trim()) return;
    setLoading(true); setError("");
    const catalogSummary = CATALOG.map(c => `${c.id}: ${c.title} (${c.domain}, ${c.level})`).join("\n");
    try {
      let extracted;
      try {
        extracted = await askClaude(
          `You extract a structured learner profile from a free-text goal statement. Respond with ONLY a JSON object, no prose, no markdown fences, matching exactly:
{"goal": string, "domain": one of ${JSON.stringify(DOMAINS)}, "level": "beginner"|"intermediate"|"advanced", "interests": string[], "weeklyHours": number, "background": string}
Pick the closest domain even if not an exact match. Infer weeklyHours as a reasonable number (3-15) if not stated.`,
          chatText
        );
      } catch {
        extracted = heuristicProfile(chatText);
      }
      setProfile(extracted);

      let generated;
      try {
        generated = await askClaude(
          `You are a learning path generator. You may ONLY reference course IDs from this catalog (do not invent new ones):
${catalogSummary}

Given a learner profile, choose an ordered sequence of catalog items (by id) that respects prerequisites, fits the learner's level and weekly hours, moves toward their goal, and ends with an assessment or capstone project if one exists for that domain. Prefer 6-10 steps. Mark milestone:true for projects/assessments or major checkpoints.

Respond with ONLY JSON, no prose, matching exactly:
{"steps": [{"courseId": string, "milestone": boolean, "rationale": string}], "skillTargets": {"<skillKey>": number 0-100}}
Rationale should be one short sentence explaining why that step is included for THIS learner, referencing their goal or background.`,
          JSON.stringify(extracted)
        );
        // Validate courseIds exist; fall back if the model invented one
        const valid = generated.steps.every(s => courseById[s.courseId]);
        if (!valid || !generated.steps.length) throw new Error("invalid path");
      } catch {
        generated = heuristicPath(extracted);
      }
      setPath(generated);
      setStage("roadmap");
    } catch (e) {
      setError("Something went wrong generating your path. Please try describing your goal again.");
    } finally {
      setLoading(false);
    }
  }

  function toggleComplete(courseId) {
    setCompleted(prev => {
      const next = new Set(prev);
      next.has(courseId) ? next.delete(courseId) : next.add(courseId);
      return next;
    });
  }

  async function skipAndRegenerate(courseId) {
    if (!path || !profile) return;
    setLoading(true); setError("");
    const doneIds = [...completed];
    const catalogSummary = CATALOG.map(c => `${c.id}: ${c.title} (${c.domain}, ${c.level})`).join("\n");
    try {
      let regenerated;
      try {
        regenerated = await askClaude(
          `You are a learning path generator adapting an existing path based on learner feedback. Catalog (only use these ids):
${catalogSummary}
The learner has completed: ${JSON.stringify(doneIds)}. They want to SKIP course "${courseId}" and never see it again in this path — find an alternative route toward the same goal, respecting prerequisites. Keep completed steps in the path. Respond with ONLY JSON matching exactly:
{"steps": [{"courseId": string, "milestone": boolean, "rationale": string}], "skillTargets": {"<skillKey>": number 0-100}}`,
          JSON.stringify(profile)
        );
        const valid = regenerated.steps.every(s => courseById[s.courseId]) && !regenerated.steps.some(s => s.courseId === courseId);
        if (!valid || !regenerated.steps.length) throw new Error("invalid");
      } catch {
        const filtered = heuristicPath(profile);
        regenerated = { ...filtered, steps: filtered.steps.filter(s => s.courseId !== courseId) };
      }
      setPath(regenerated);
      setActiveNode(null);
    } catch {
      setError("Couldn't adjust the path just now — please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function sendAssistantMessage(presetQuestion) {
    const question = presetQuestion || assistantInput.trim();
    if (!question) return;
    setAssistantMsgs(m => [...m, { role: "user", text: question }]);
    setAssistantInput("");
    setAssistantLoading(true);
    try {
      const context = {
        profile,
        pathTitles: path?.steps.map(s => ({ id: s.courseId, title: courseById[s.courseId]?.title, rationale: s.rationale, milestone: s.milestone })),
        completed: [...completed],
      };
      let answer;
      try {
        answer = await askClaude(
          `You are a friendly learning advisor embedded in a learning-path app. Answer the learner's question about their personalized path using this context (their profile and current roadmap). Be specific, reference actual step titles from the context, keep it under 120 words, plain text only, no markdown headers.`,
          `Context: ${JSON.stringify(context)}\n\nQuestion: ${question}`,
          { json: false }
        );
      } catch {
        answer = "I couldn't reach the recommendation engine just now, but generally: each step in your path was chosen because it either builds a prerequisite skill or moves you directly toward your stated goal. Try again in a moment for a more specific answer.";
      }
      setAssistantMsgs(m => [...m, { role: "assistant", text: answer }]);
    } finally {
      setAssistantLoading(false);
    }
  }

  const totalSteps = path?.steps.length || 0;
  const doneSteps = path?.steps.filter(s => completed.has(s.courseId)).length || 0;
  const progressPct = totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0;

  const radarData = useMemo(() => {
    if (!path) return [];
    const current = {};
    path.steps.forEach(s => {
      if (completed.has(s.courseId)) {
        const c = courseById[s.courseId];
        Object.entries(c.skills).forEach(([k, v]) => { current[k] = (current[k] || 0) + v; });
      }
    });
    const keys = Object.keys(path.skillTargets || {});
    return keys.map(k => ({
      skill: SKILL_LABELS[k] || k,
      target: Math.min(100, path.skillTargets[k]),
      current: Math.min(100, current[k] || 0),
    }));
  }, [path, completed, courseById]);

  const nextAction = useMemo(() => {
    if (!path) return null;
    return path.steps.find(s => !completed.has(s.courseId));
  }, [path, completed]);

  return (
    <div style={{
      "--bg": "#12191B", "--surface": "#1C2528", "--surface-alt": "#212B2E",
      "--text": "#EDE7DA", "--text-muted": "#93A19E", "--amber": "#E2A23B",
      "--moss": "#6E9B72", "--rust": "#C1602D", "--border": "#2E3A3D",
      background: "var(--bg)", color: "var(--text)", minHeight: "100vh",
      fontFamily: "'IBM Plex Sans', system-ui, sans-serif", display: "flex", flexDirection: "column"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=IBM+Plex+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        .serif { font-family: 'Fraunces', Georgia, serif; }
        .spin { animation: spin 1.2s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        button { font-family: inherit; cursor: pointer; }
        textarea, input { font-family: inherit; }
        ::selection { background: var(--amber); color: #1C2528; }
        .navbtn { display:flex; align-items:center; gap:10px; padding:10px 14px; border-radius:8px; border:1px solid transparent; background:transparent; color:var(--text-muted); font-size:14px; width:100%; text-align:left; }
        .navbtn.active { background: var(--surface-alt); color: var(--text); border-color: var(--border); }
        .navbtn:disabled { opacity: 0.35; cursor: not-allowed; }
        .card { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; }
        @media (max-width: 760px) {
          .app-shell { flex-direction: column !important; }
          .sidebar { flex-direction: row !important; width: 100% !important; border-right: none !important; border-bottom: 1px solid var(--border); overflow-x: auto; }
        }
      `}</style>

      {/* Header */}
      <header style={{
        display: "flex", alignItems: "center", gap: 10, padding: "16px 22px",
        borderBottom: "1px solid var(--border)", flexShrink: 0
      }}>
        <Compass size={22} color="var(--amber)" />
        <span className="serif" style={{ fontSize: 20, fontWeight: 600, letterSpacing: 0.2 }}>Waymark</span>
        <span style={{ color: "var(--text-muted)", fontSize: 13, marginLeft: 4 }}>a personalized learning path recommender</span>
        {profile && (
          <span style={{ marginLeft: "auto", fontSize: 13, color: "var(--text-muted)" }}>
            {profile.domain} · {profile.level}
          </span>
        )}
      </header>

      <div className="app-shell" style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* Sidebar */}
        <nav className="sidebar" style={{
          width: 210, flexShrink: 0, borderRight: "1px solid var(--border)",
          padding: 14, display: "flex", flexDirection: "column", gap: 4
        }}>
          <button className={`navbtn ${stage === "intake" ? "active" : ""}`} onClick={() => setStage("intake")}>
            <MessageCircle size={16} /> Describe your goal
          </button>
          <button className={`navbtn ${stage === "roadmap" ? "active" : ""}`} disabled={!path} onClick={() => setStage("roadmap")}>
            <MapPin size={16} /> Your roadmap
          </button>
          <button className={`navbtn ${stage === "dashboard" ? "active" : ""}`} disabled={!path} onClick={() => setStage("dashboard")}>
            <TrendingUp size={16} /> Progress dashboard
          </button>
        </nav>

        {/* Main content */}
        <main style={{ flex: 1, minWidth: 0, padding: 28, overflowY: "auto" }}>
          {stage === "intake" && (
            <IntakeStage
              chatText={chatText} setChatText={setChatText}
              onSubmit={handleIntakeSubmit} loading={loading} error={error}
              profile={profile}
            />
          )}

          {stage === "roadmap" && path && (
            <RoadmapStage
              path={path} courseById={courseById} completed={completed}
              toggleComplete={toggleComplete} activeNode={activeNode} setActiveNode={setActiveNode}
              skipAndRegenerate={skipAndRegenerate} loading={loading} error={error}
              profile={profile}
              askWhy={(courseTitle) => { setAssistantOpen(true); sendAssistantMessage(`Why was "${courseTitle}" recommended for me?`); }}
            />
          )}

          {stage === "dashboard" && path && (
            <DashboardStage
              path={path} courseById={courseById} completed={completed}
              progressPct={progressPct} doneSteps={doneSteps} totalSteps={totalSteps}
              radarData={radarData} nextAction={nextAction} profile={profile}
              goToRoadmap={() => setStage("roadmap")}
            />
          )}
        </main>
      </div>

      {/* Floating assistant */}
      {path && (
        <>
          <button onClick={() => setAssistantOpen(o => !o)} style={{
            position: "fixed", bottom: 24, right: 24, width: 52, height: 52, borderRadius: "50%",
            background: "var(--amber)", border: "none", display: "flex", alignItems: "center",
            justifyContent: "center", boxShadow: "0 6px 18px rgba(0,0,0,0.35)", zIndex: 40
          }}>
            {assistantOpen ? <X size={22} color="#1C2528" /> : <Sparkles size={22} color="#1C2528" />}
          </button>

          {assistantOpen && (
            <div className="card" style={{
              position: "fixed", bottom: 88, right: 24, width: 360, maxWidth: "88vw", height: 460,
              display: "flex", flexDirection: "column", zIndex: 40, overflow: "hidden"
            }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
                <Sparkles size={16} color="var(--amber)" />
                <span style={{ fontSize: 14, fontWeight: 500 }}>Ask about your path</span>
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                {assistantMsgs.length === 0 && (
                  <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5 }}>
                    Ask me why a course was recommended, whether you can skip something, or what to focus on next.
                  </p>
                )}
                {assistantMsgs.map((m, i) => (
                  <div key={i} style={{
                    alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                    background: m.role === "user" ? "var(--amber)" : "var(--surface-alt)",
                    color: m.role === "user" ? "#1C2528" : "var(--text)",
                    padding: "8px 12px", borderRadius: 10, fontSize: 13.5, lineHeight: 1.5, maxWidth: "88%"
                  }}>{m.text}</div>
                ))}
                {assistantLoading && <Loader label="Thinking…" />}
                <div ref={chatEndRef} />
              </div>
              <div style={{ display: "flex", borderTop: "1px solid var(--border)", padding: 8, gap: 6 }}>
                <input
                  value={assistantInput}
                  onChange={e => setAssistantInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendAssistantMessage()}
                  placeholder="Ask a question…"
                  style={{
                    flex: 1, background: "var(--surface-alt)", border: "1px solid var(--border)",
                    borderRadius: 8, padding: "8px 10px", color: "var(--text)", fontSize: 13.5, outline: "none"
                  }}
                />
                <button onClick={() => sendAssistantMessage()} style={{
                  background: "var(--amber)", border: "none", borderRadius: 8, width: 36,
                  display: "flex", alignItems: "center", justifyContent: "center"
                }}><Send size={15} color="#1C2528" /></button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------
   STAGE 1 — INTAKE / PROFILING CHAT
----------------------------------------------------------------*/
function IntakeStage({ chatText, setChatText, onSubmit, loading, error, profile }) {
  const examples = [
    "I know basic Python and want to become a machine learning engineer within 6 months, ~8 hrs/week.",
    "Total beginner, want to build and deploy my own web app as a side project.",
    "I've done some user research at work informally — want to move into a real UX design role.",
  ];
  return (
    <div style={{ maxWidth: 640 }}>
      <h1 className="serif" style={{ fontSize: 30, margin: "0 0 8px", fontWeight: 500 }}>
        Where are you headed?
      </h1>
      <p style={{ color: "var(--text-muted)", lineHeight: 1.6, marginBottom: 22 }}>
        Describe your goal in your own words — what you already know, how much time you have,
        and what you're trying to become or build. The assistant will turn this into a learner
        profile and a step-by-step path.
      </p>

      <div className="card" style={{ padding: 16 }}>
        <textarea
          value={chatText}
          onChange={e => setChatText(e.target.value)}
          rows={5}
          placeholder="e.g. I'm a marketing analyst who knows Excel well. I want to move into a data analyst role and can commit about 6 hours a week…"
          style={{
            width: "100%", background: "var(--surface-alt)", border: "1px solid var(--border)",
            borderRadius: 8, padding: 12, color: "var(--text)", fontSize: 14.5, resize: "vertical", outline: "none"
          }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
            The more specific you are about your current skills, the sharper the plan.
          </span>
          <button onClick={onSubmit} disabled={loading || !chatText.trim()} style={{
            background: "var(--amber)", border: "none", borderRadius: 8, padding: "10px 18px",
            display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 500, color: "#1C2528",
            opacity: loading || !chatText.trim() ? 0.6 : 1
          }}>
            {loading ? <RefreshCw size={15} className="spin" /> : <ChevronRight size={15} />}
            {loading ? "Building your path…" : "Generate my path"}
          </button>
        </div>
      </div>

      {error && (
        <div style={{ marginTop: 14, display: "flex", gap: 8, color: "var(--rust)", fontSize: 13.5 }}>
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <div style={{ marginTop: 26 }}>
        <p style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 8, letterSpacing: 0.2 }}>Try one of these</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {examples.map((ex, i) => (
            <button key={i} onClick={() => setChatText(ex)} style={{
              textAlign: "left", background: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 8, padding: "10px 12px", color: "var(--text-muted)", fontSize: 13.5
            }}>{ex}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   STAGE 2 — ROADMAP
----------------------------------------------------------------*/
function RoadmapStage({ path, courseById, completed, toggleComplete, activeNode, setActiveNode, skipAndRegenerate, loading, error, profile, askWhy }) {
  return (
    <div style={{ maxWidth: 720 }}>
      <h1 className="serif" style={{ fontSize: 26, margin: "0 0 4px", fontWeight: 500 }}>Your learning path</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: 24, lineHeight: 1.6 }}>
        {path.steps.length} steps toward: <span style={{ color: "var(--text)" }}>{profile?.goal}</span>
      </p>
      {loading && <div style={{ marginBottom: 16 }}><Loader label="Adjusting your path…" /></div>}
      {error && <div style={{ marginBottom: 16, color: "var(--rust)", fontSize: 13.5, display: "flex", gap: 8 }}><AlertCircle size={16} />{error}</div>}

      <div style={{ position: "relative", paddingLeft: 28 }}>
        <div style={{ position: "absolute", left: 9, top: 8, bottom: 8, width: 2, background: "var(--border)" }} />
        {path.steps.map((step, i) => {
          const course = courseById[step.courseId];
          if (!course) return null;
          const isDone = completed.has(step.courseId);
          const prereqsMet = course.prereq.every(p => completed.has(p) || !path.steps.some(s => s.courseId === p));
          const isOpen = activeNode === step.courseId;
          return (
            <div key={step.courseId} style={{ position: "relative", marginBottom: 14 }}>
              <div style={{
                position: "absolute", left: -28, top: 14, width: 20, height: 20, borderRadius: "50%",
                background: isDone ? "var(--moss)" : "var(--surface)", border: `2px solid ${isDone ? "var(--moss)" : "var(--amber)"}`,
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                {isDone ? <CheckCircle2 size={13} color="#12191B" /> : step.milestone ? <Flag size={11} color="var(--amber)" /> : null}
              </div>

              <div className="card" style={{ padding: "14px 16px", cursor: "pointer" }}
                onClick={() => setActiveNode(isOpen ? null : step.courseId)}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12, color: "var(--text-muted)", width: 16 }}>{i + 1}</span>
                  <span style={{ fontSize: 15, fontWeight: 500 }}>{course.title}</span>
                  <TypeBadge type={course.type} />
                  <span style={{ fontSize: 12, color: "var(--text-muted)", marginLeft: "auto" }}>{course.hours}h</span>
                </div>

                {isOpen && (
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border)" }}>
                    <p style={{ fontSize: 13.5, color: "var(--text-muted)", lineHeight: 1.6, marginBottom: 10 }}>
                      {step.rationale}
                    </p>
                    {course.prereq.length > 0 && (
                      <p style={{ fontSize: 12.5, color: "var(--text-muted)", marginBottom: 10 }}>
                        Prerequisites: {course.prereq.map(p => courseById[p]?.title).join(", ")}
                      </p>
                    )}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} onClick={e => e.stopPropagation()}>
                      <button onClick={() => toggleComplete(step.courseId)} style={{
                        background: isDone ? "var(--surface-alt)" : "var(--moss)", border: "1px solid var(--border)",
                        borderRadius: 7, padding: "6px 12px", fontSize: 13, color: isDone ? "var(--text)" : "#12191B",
                        display: "flex", alignItems: "center", gap: 6
                      }}>
                        {isDone ? <Circle size={13} /> : <CheckCircle2 size={13} />}
                        {isDone ? "Mark incomplete" : "Mark complete"}
                      </button>
                      <button onClick={() => askWhy(course.title)} style={{
                        background: "transparent", border: "1px solid var(--border)", borderRadius: 7,
                        padding: "6px 12px", fontSize: 13, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 6
                      }}><Sparkles size={13} /> Ask why</button>
                      {!isDone && (
                        <button onClick={() => skipAndRegenerate(step.courseId)} style={{
                          background: "transparent", border: "1px solid var(--border)", borderRadius: 7,
                          padding: "6px 12px", fontSize: 13, color: "var(--rust)", display: "flex", alignItems: "center", gap: 6
                        }}><SkipForward size={13} /> Skip &amp; reroute</button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   STAGE 3 — DASHBOARD
----------------------------------------------------------------*/
function DashboardStage({ path, courseById, completed, progressPct, doneSteps, totalSteps, radarData, nextAction, profile, goToRoadmap }) {
  const nextCourse = nextAction ? courseById[nextAction.courseId] : null;
  const milestones = path.steps.filter(s => s.milestone);

  return (
    <div style={{ maxWidth: 860 }}>
      <h1 className="serif" style={{ fontSize: 26, margin: "0 0 4px", fontWeight: 500 }}>Progress dashboard</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: 24 }}>{profile?.domain} · {profile?.level} level</p>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 18 }}>
        {/* Progress card */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <Layers size={16} color="var(--amber)" />
            <span style={{ fontSize: 14, fontWeight: 500 }}>Overall progress</span>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
            <span className="serif" style={{ fontSize: 34 }}>{progressPct}%</span>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{doneSteps} of {totalSteps} steps complete</span>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: "var(--surface-alt)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${progressPct}%`, background: "var(--moss)", transition: "width 0.4s ease" }} />
          </div>

          <div style={{ marginTop: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <Flag size={15} color="var(--amber)" />
              <span style={{ fontSize: 13.5, fontWeight: 500 }}>Milestones</span>
            </div>
            {milestones.map(m => {
              const c = courseById[m.courseId];
              const done = completed.has(m.courseId);
              return (
                <div key={m.courseId} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", fontSize: 13.5 }}>
                  {done ? <CheckCircle2 size={15} color="var(--moss)" /> : <Circle size={15} color="var(--text-muted)" />}
                  <span style={{ color: done ? "var(--text)" : "var(--text-muted)" }}>{c.title}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Skill radar */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <Target size={16} color="var(--amber)" />
            <span style={{ fontSize: 14, fontWeight: 500 }}>Skill development</span>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: "#93A19E", fontSize: 11 }} />
                <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 100]} />
                <Radar name="Target" dataKey="target" stroke="#93A19E" fill="#93A19E" fillOpacity={0.12} />
                <Radar name="Current" dataKey="current" stroke="var(--amber)" fill="var(--amber)" fillOpacity={0.35} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Next action */}
      <div className="card" style={{ padding: 20, marginTop: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <BookOpen size={16} color="var(--amber)" />
          <span style={{ fontSize: 14, fontWeight: 500 }}>Next recommended action</span>
        </div>
        {nextCourse ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>{nextCourse.title}</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{nextAction.rationale}</div>
            </div>
            <button onClick={goToRoadmap} style={{
              background: "var(--amber)", border: "none", borderRadius: 8, padding: "9px 16px",
              fontSize: 13.5, fontWeight: 500, color: "#12191B", display: "flex", alignItems: "center", gap: 6
            }}>Open roadmap <ChevronRight size={14} /></button>
          </div>
        ) : (
          <p style={{ color: "var(--text-muted)", fontSize: 14 }}>You've completed every step in your current path — nice work. Describe a new goal to keep going.</p>
        )}
      </div>
    </div>
  );
}

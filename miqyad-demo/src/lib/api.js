// Two ways to run:
//  - normal: the page calls the Python server (api.py)
//  - static (VITE_STATIC=1): no server; tables are prepared files and the model runs in the browser
const STATIC = !!import.meta.env.VITE_STATIC;
const BASE = import.meta.env.DEV ? "http://localhost:8000" : "";
const REVIEW_THRESHOLD = 0.5;

async function call(path, options) {
  const res = await fetch(BASE + path, options);
  if (!res.ok) throw new Error("The server returned an error (" + res.status + ")");
  return res.json();
}
const file = async (name) => {
  const res = await fetch("/data/" + name + ".json");
  if (!res.ok) throw new Error("Data file missing: " + name);
  return res.json();
};
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "_");

async function predictStatic(text) {
  const { predictProba } = await import("./model.js");
  const { classes, p } = await predictProba(text);
  const order = p.map((v, i) => i).sort((a, b) => p[b] - p[a]);
  const top = order.slice(0, 3).map((i) => ({ category: classes[i], probability: Math.round(p[i] * 1000) / 1000 }));
  return {
    category: top[0].category, confidence: top[0].probability, needs_review: top[0].probability < REVIEW_THRESHOLD, top3: top,
    note: "The model agrees with the labels prepared by the team. Descriptions of a new company need review by people.",
  };
}

function parseCsv(text) {
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cur); cur = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
    else cur += c;
  }
  if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim() !== ""));
}

async function uploadStatic(csv) {
  const rows = parseCsv(csv);
  const head = rows[0].map((c) => c.trim().toLowerCase());
  const k = ["description", "text", "descriptions"].map((n) => head.indexOf(n)).find((i) => i >= 0);
  if (k === undefined) return { error: "The file needs a column named description." };
  const body = rows.slice(1).filter((r) => (r[k] || "").trim()).slice(0, 2000);
  const out = [];
  for (const r of body) {
    const o = {}; head.forEach((h, i) => { o[h === head[k] ? "description" : h] = r[i] ?? null; });
    const pr = await predictStatic(r[k]);
    o.category = pr.category; o.confidence = Math.round(pr.confidence * 100) / 100; o.needs_review = o.confidence < REVIEW_THRESHOLD;
    out.push(o);
  }
  const summary = {};
  out.forEach((o) => { summary[o.category] = (summary[o.category] || 0) + 1; });
  const sorted = Object.fromEntries(Object.entries(summary).sort((a, b) => b[1] - a[1]));
  return {
    total: out.length, needs_review: out.filter((o) => o.needs_review).length, summary: sorted,
    columns: head.map((h, i) => (i === k ? "description" : h)), rows: out.slice(0, 300),
  };
}

// Review decisions are kept in this browser only (static version).
const KEY = "miqyad_review_log";
const readLog = () => { try { return JSON.parse(window.localStorage.getItem(KEY) || "[]"); } catch { return window.__rlog || []; } };
const writeLog = (l) => { window.__rlog = l; try { window.localStorage.setItem(KEY, JSON.stringify(l)); } catch { /* ignore */ } };

export const classify = (text) =>
  STATIC ? predictStatic(text) : call("/predict", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
export const getCompanies = () => (STATIC ? file("companies") : call("/companies"));
export const getSmallCompanies = () => file("small_companies").catch(() => []);
export const getMonthly = () => (STATIC ? file("monthly") : call("/monthly"));
export const getOperator = (name) => (STATIC ? file("op_" + slug(name)) : call("/operator/" + encodeURIComponent(name)));
export const getQueue = () => (STATIC ? file("queue") : call("/review-queue?limit=80"));
export const getReviewLog = () => (STATIC ? Promise.resolve({ items: readLog() }) : call("/review-log"));
export const saveReview = (d) => {
  if (!STATIC) return call("/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
  writeLog([...readLog(), { ...d, time: new Date().toISOString().slice(0, 16).replace("T", " ") }]);
  return Promise.resolve({ saved: true });
};
export const uploadReport = (csv) =>
  STATIC ? uploadStatic(csv) : call("/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ csv }) });

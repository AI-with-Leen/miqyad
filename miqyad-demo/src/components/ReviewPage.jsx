import { useEffect, useState } from "react";
import Hero from "./Hero.jsx";
import { getQueue, getReviewLog, saveReview } from "../lib/api.js";
import { CATEGORY_COLOR, CATEGORY_INFO } from "../lib/data.js";

const SPECIAL = { "MOTIONAL AD": "Motional", "AIMOTIVE": "aiMotive", "EASYMILE": "EasyMile", "IMAGRY": "Imagry", "QUALCOMM": "Qualcomm" };
const nice = (s) => s.split(", ").map((x) => SPECIAL[x] || x.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())).join(", ");

export default function ReviewPage() {
  const [q, setQ] = useState(null);
  const [done, setDone] = useState({});
  const [tab, setTab] = useState("pending");
  const [other, setOther] = useState({});
  const [err, setErr] = useState("");

  useEffect(() => {
    getQueue().then(setQ).catch((e) => setErr(e.message));
    getReviewLog().then((r) => { const m = {}; r.items.filter((i) => i.decision !== "note").forEach((i) => (m[i.text] = i)); setDone(m); }).catch(() => {});
  }, []);
  if (err) return <main className="main"><p className="error">{err}. Is the server running?</p></main>;
  if (!q) return <main className="main"><p className="muted">Loading...</p></main>;

  const decide = async (it, decision, category) => {
    const rec = { text: it.text, decision, category, note: "" };
    await saveReview(rec); setDone((d) => ({ ...d, [it.text]: rec }));
  };
  const items = q.items.filter((i) => (tab === "pending" ? !done[i.text] : !!done[i.text]));
  const nDone = Object.keys(done).filter((t) => q.items.some((i) => i.text === t)).length;

  return (
    <>
      <Hero eyebrow="TGA Stage 2" title="Review queue" lead="Descriptions the model is not sure about (confidence below 0.5). A person confirms or changes the cause." />
      <main className="main">
        <div className="rv__top">
          <div className="mini mini--3">
            <div><b>{q.total}</b><span>Descriptions to review</span></div>
            <div><b>{nDone}</b><span>Reviewed here</span></div>
            <div><b>{q.items.reduce((a, b) => a + b.records, 0).toLocaleString()}</b><span>Records in the list below</span></div>
          </div>
          <div className="tabs">
            {[["pending", "Pending"], ["done", "Reviewed"]].map(([k, l]) => (
              <button key={k} className={"tab" + (tab === k ? " is-on" : "")} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>
        </div>

        <p className="muted rv__hint">The list shows the 80 descriptions that appear in the most records. Decisions are saved in the review log. The model is not retrained in this prototype.</p>

        {items.length === 0 && <div className="card"><p className="muted">{tab === "pending" ? "Nothing is waiting for review." : "No decisions yet."}</p></div>}
        <div className="rv">
          {items.map((it) => {
            const dn = done[it.text];
            return (
              <article key={it.text} className="card rv__card">
                <p className="rv__text">{it.text}</p>
                <div className="rv__meta">
                  <span><b>{it.records.toLocaleString()}</b> records</span><span>{nice(it.companies)}</span>
                  <span>Model confidence {Math.round(it.confidence * 100)}%</span>
                </div>
                {dn ? (
                  <div className="banner banner--ok"><b>{dn.decision === "confirm" ? "Confirmed" : "Changed"}:</b> {dn.category}</div>
                ) : (
                  <div className="rv__act">
                    <button className="btn" onClick={() => decide(it, "confirm", it.team_label)}><i className="dot" style={{ background: CATEGORY_COLOR[it.team_label] }} /> Keep: {it.team_label}</button>
                    {it.model_label !== it.team_label && (
                      <button className="btn" onClick={() => decide(it, "change", it.model_label)}><i className="dot" style={{ background: CATEGORY_COLOR[it.model_label] }} /> Use model: {it.model_label}</button>
                    )}
                    <select value={other[it.text] || ""} onChange={(e) => setOther({ ...other, [it.text]: e.target.value })}>
                      <option value="">Another category...</option>
                      {Object.keys(CATEGORY_INFO).map((c) => <option key={c}>{c}</option>)}
                    </select>
                    {other[it.text] && <button className="btn btn--primary" onClick={() => decide(it, "change", other[it.text])}>Save</button>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </main>
    </>
  );
}

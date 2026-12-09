import { useState } from "react";
import { CATEGORY_COLOR, LETTERS } from "../lib/data.js";
import { nice, updateSub, stamp } from "../lib/store.js";

export const RESULT = {
  "ALERTS RAISED": ["Alerts raised", "badge--warn"], "CANNOT ASSESS": ["Cannot assess", "badge--muted"], "NO ALERTS RAISED": ["No alerts", "badge--ok"],
};
export const STATUS = {
  "Submitted": "badge--gray", "Clarification requested": "badge--warn", "Reply sent": "badge--gray", "Reviewed": "badge--ok",
};
const CHK = { ok: ["Within", "badge--ok"], alert: ["Needs review", "badge--warn"], cannot: ["Cannot assess", "badge--muted"], skipped: ["Not applied", "badge--gray"], info: ["For a person", "badge--gray"] };

// One submitted report. role = "operator" or "tga"
export default function SubmissionView({ sub, role }) {
  const [note, setNote] = useState("");
  const cats = Object.entries(sub.summary).sort((a, b) => b[1] - a[1]);
  const flagged = sub.rows.filter((r) => r.needs_review);
  const [res, rcls] = RESULT[sub.result];
  const act = (status, by, text) => { updateSub(sub.id, (x) => ({ ...x, status, log: [...x.log, { time: stamp(), by, text }] })); setNote(""); };

  return (
    <section className="op__main">
      <div className="op__head">
        <div>
          <h2>{sub.id} · {nice(sub.operator)}</h2>
          <span className="muted">Operator {LETTERS[sub.operator] || ""} · {sub.file} · period {sub.period || "not stated"} · submitted {sub.submittedAt}</span>
        </div>
        <div className="op__actions">
          <span className={"badge " + rcls}>{res}</span>
          <span className={"badge " + STATUS[sub.status]}>{sub.status}</span>
        </div>
      </div>

      {sub.note && <div className="card notebox"><b>Note from the operator</b><p>{sub.note}</p></div>}

      {sub.alerts.length > 0 && (
        <div className="card alertbox">
          <div className="card__head"><span>{role === "tga" ? "Why this request has an alert" : "What the checks found"}</span></div>
          <ul>{sub.alerts.map((a) => <li key={a}>{a}</li>)}</ul>
          <p className="note">Example rules set by the project team. Not TGA criteria. An alert does not mean that the operator is not ready.</p>
        </div>
      )}

      <div className="grid2 grid2--b">
        <div className="card">
          <div className="card__head"><span>Checks</span></div>
          <table className="plain plain--tight">
            <thead><tr><th>Check</th><th>Value</th><th>Example criterion</th><th>Status</th></tr></thead>
            <tbody>{sub.checks.map((c) => (
              <tr key={c.name}><td>{c.name}</td><td><b>{c.value}</b></td><td className="op__txt">{c.criterion}</td>
                <td><span className={"badge " + CHK[c.status][1]}>{CHK[c.status][0]}</span></td></tr>))}</tbody>
          </table>
        </div>
        <div className="card">
          <div className="card__head"><span>Causes in this report</span><small className="muted">{sub.total} records</small></div>
          <ul className="bars">{cats.map(([c, n]) => (
            <li key={c}><span className="bars__name"><i className="dot" style={{ background: CATEGORY_COLOR[c] }} />{c}</span>
              <span className="bars__track"><span className="bars__fill" style={{ width: (n / sub.total) * 100 + "%", background: CATEGORY_COLOR[c] }} /></span>
              <span className="bars__val">{n}</span></li>))}</ul>
        </div>
      </div>

      <div className="card">
        <div className="card__head"><span>{flagged.length ? "Descriptions that need a person" : "Classified records"}</span><small className="muted">{flagged.length ? flagged.length + " of " + sub.total : "first 12"}</small></div>
        <table className="plain plain--tight">
          <thead><tr><th>Description</th><th>Cause</th><th>Confidence</th></tr></thead>
          <tbody>{(flagged.length ? flagged : sub.rows).slice(0, 12).map((r, i) => (
            <tr key={i}><td className="op__txt">{r.description}</td>
              <td><i className="dot" style={{ background: CATEGORY_COLOR[r.category] }} /> {r.category}</td><td>{Math.round(r.confidence * 100)}%</td></tr>))}</tbody>
        </table>
      </div>

      <div className="card">
        <div className="card__head"><span>Messages</span></div>
        <ul className="msgs">{sub.log.map((m, i) => (
          <li key={i} className={m.by === "TGA reviewer" ? "is-tga" : ""}><b>{m.by}</b><small>{m.time}</small><span>{m.text}</span></li>))}</ul>

        {role === "tga" && sub.status !== "Reviewed" && (
          <div className="act">
            <textarea className="qc__ta" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write a question for the operator (optional for 'Mark as reviewed')" />
            <div className="qc__row">
              <button className="btn btn--primary" disabled={!note.trim()} onClick={() => act("Clarification requested", "TGA reviewer", note.trim())}>Request clarification</button>
              <button className="btn" onClick={() => act("Reviewed", "TGA reviewer", note.trim() || "Reviewed. No further request.")}>Mark as reviewed</button>
            </div>
            <p className="note">Miqyad gives evidence for a person to review. The decision belongs to the TGA.</p>
          </div>
        )}
        {role === "operator" && sub.status === "Clarification requested" && (
          <div className="act">
            <textarea className="qc__ta" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write your reply to the TGA" />
            <div className="qc__row"><button className="btn btn--primary" disabled={!note.trim()} onClick={() => act("Reply sent", "Operator", note.trim())}>Send reply</button></div>
          </div>
        )}
      </div>
    </section>
  );
}

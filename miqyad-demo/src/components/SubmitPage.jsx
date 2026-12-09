import { useRef, useState } from "react";
import Hero from "./Hero.jsx";
import { uploadReport } from "../lib/api.js";
import { runChecks } from "../lib/checks.js";
import { addSub, nice } from "../lib/store.js";
import { CATEGORY_COLOR } from "../lib/data.js";
import { RESULT } from "./SubmissionView.jsx";

const CHK = { ok: ["Within", "badge--ok"], alert: ["Needs review", "badge--warn"], cannot: ["Cannot assess", "badge--muted"], skipped: ["Not applied", "badge--gray"], info: ["For a person", "badge--gray"] };

// Operator view: upload a report, see the checks, submit to the TGA
export default function SubmitPage({ me, go }) {
  const [res, setRes] = useState(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(null);
  const [from, setFrom] = useState("2025-01");
  const [to, setTo] = useState("2025-12");
  const [note, setNote] = useState("");
  const [demo, setDemo] = useState(false);
  const ref = useRef();

  const run = async (text, label) => {
    setBusy(true); setErr(""); setSent(null); setName(label);
    try { const r = await uploadReport(text); if (r.error) { setErr(r.error); setRes(null); } else setRes(r); }
    catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const onFile = (f) => { if (f) f.text().then((t) => run(t, f.name)); };
  const sample = (file) => fetch("/" + file).then((r) => r.text()).then((t) => run(t, file));
  const out = res ? runChecks(res) : null;
  const cats = res ? Object.entries(res.summary).sort((a, b) => b[1] - a[1]) : [];

  const submit = () => {
    const s = addSub({ operator: me, file: name, total: res.total, needsReview: res.needs_review, summary: res.summary, period: from + " to " + to, note: note.trim(), rows: res.rows.slice(0, 120), checks: out.checks, alerts: out.alerts, result: out.result });
    setSent(s);
  };

  return (
    <>
      <Hero eyebrow="Operator portal" title="Submit a report" lead="" />
      <main className="main">
        <div className="card up" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}>
          <div className="card__head"><span>Report details</span></div>
          <div className="form">
            <label>Operator<input value={nice(me)} readOnly /></label>
            <label>Period from<input type="month" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
            <label>Period to<input type="month" value={to} onChange={(e) => setTo(e.target.value)} /></label>
            <label className="form__wide">Note to the TGA (optional)<textarea className="qc__ta" rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          </div>
          <div className="up__box">
            <b>{name ? name : "Drop the report here"}</b>
            <span>CSV file with a description column. A date column is optional.</span>
            <div className="qc__row">
              <button className="btn btn--primary" onClick={() => ref.current.click()} disabled={busy}>{name ? "Choose another file" : "Choose a file"}</button>
            </div>
            <input ref={ref} type="file" accept=".csv" hidden onChange={(e) => onFile(e.target.files[0])} />
          </div>
          {busy && <p className="muted">Analyzing...</p>}
          {err && <p className="error">{err}</p>}
          <div className="demofiles">
            <button className="link" onClick={() => setDemo(!demo)}>{demo ? "Hide" : "Show"} demo files</button>
            {demo && (
              <span>For the demo only:
                <button className="link" onClick={() => sample("sample_report.csv")} disabled={busy}>Report with no alerts</button>
                <button className="link" onClick={() => sample("sample_report_alerts.csv")} disabled={busy}>Report with an alert</button>
              </span>)}
          </div>
        </div>

        {res && (
          <>
            <div className="mini mini--3 mt2">
              <div><b>{res.total}</b><span>Rows analyzed ({name})</span></div>
              <div><b>{res.total - res.needs_review}</b><span>Classified with confidence 0.5 or more</span></div>
              <div><b>{res.needs_review}</b><span>Need a person to review</span></div>
            </div>

            <div className="grid2 grid2--b">
              <div className="card">
                <div className="card__head"><span>Checks before you submit</span><span className={"badge " + RESULT[out.result][1]}>{RESULT[out.result][0]}</span></div>
                <table className="plain plain--tight">
                  <thead><tr><th>Check</th><th>Value</th><th>Status</th></tr></thead>
                  <tbody>{out.checks.map((c) => (
                    <tr key={c.name}><td>{c.name}<small className="muted block">{c.criterion}</small></td><td><b>{c.value}</b></td>
                      <td><span className={"badge " + CHK[c.status][1]}>{CHK[c.status][0]}</span></td></tr>))}</tbody>
                </table>
                {out.alerts.length > 0 && <ul className="alertlist">{out.alerts.map((a) => <li key={a}>{a}</li>)}</ul>}
                <p className="note">The TGA reviewer sees the same checks with your report. Example rules, not TGA criteria.</p>
              </div>
              <div className="card">
                <div className="card__head"><span>Causes in this report</span></div>
                <ul className="bars">{cats.map(([c, n]) => (
                  <li key={c}><span className="bars__name"><i className="dot" style={{ background: CATEGORY_COLOR[c] }} />{c}</span>
                    <span className="bars__track"><span className="bars__fill" style={{ width: (n / res.total) * 100 + "%", background: CATEGORY_COLOR[c] }} /></span>
                    <span className="bars__val">{n}</span></li>))}</ul>
              </div>
            </div>

            <div className="card submitbar">
              {sent ? (
                <>
                  <span><b>{sent.id} was submitted to the TGA.</b> You can follow its status in My submissions.</span>
                  <button className="btn btn--primary" onClick={() => go("mine")}>Open My submissions</button>
                </>
              ) : (
                <>
                  <span>Ready to send this report to the TGA as <b>{nice(me)}</b>?</span>
                  <button className="btn btn--primary" onClick={submit}>Submit to the TGA</button>
                </>
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}

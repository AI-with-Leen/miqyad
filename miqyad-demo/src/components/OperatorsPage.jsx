import { useEffect, useState } from "react";
import Hero from "./Hero.jsx";
import { LineChart } from "./Charts.jsx";
import { getCompanies, getOperator, saveReview } from "../lib/api.js";
import { CATEGORY_COLOR, LETTERS, PERMITS } from "../lib/data.js";

const SPECIAL = { "MOTIONAL AD": "Motional", "AIMOTIVE": "aiMotive", "EASYMILE": "EasyMile", "IMAGRY": "Imagry", "QUALCOMM": "Qualcomm" };
const nice = (s) => SPECIAL[s] || s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const IND = { ok: ["Within", "badge--ok"], alert: ["Needs review", "badge--warn"], cannot: ["Cannot assess", "badge--muted"], skipped: ["Not applied", "badge--gray"] };
const ST = { "ALERTS RAISED": ["Alerts raised", "badge--warn"], "CANNOT ASSESS": ["Cannot assess", "badge--muted"], "NO ALERTS RAISED": ["No alerts", "badge--ok"] };

export default function OperatorsPage({ initial }) {
  const [list, setList] = useState(null);
  const [sel, setSel] = useState(initial || null);
  const [d, setD] = useState(null);
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  const [chk, setChk] = useState([false, false, false]);
  const [err, setErr] = useState("");

  useEffect(() => { getCompanies().then((r) => { setList(r.companies); if (!sel) setSel(r.companies[0].company); }).catch((e) => setErr(e.message)); }, []);
  useEffect(() => { if (sel) { setD(null); setSaved(false); setNote(""); setChk([false, false, false]); getOperator(sel).then(setD).catch((e) => setErr(e.message)); } }, [sel]);

  if (err) return <main className="main"><p className="error">{err}. Is the server running?</p></main>;
  if (!list) return <main className="main"><p className="muted">Loading...</p></main>;
  const row = list.find((r) => r.company === sel) || {};

  const exportCsv = () => {
    const lines = ["month,records", ...d.months.map((m, i) => `${m},${d.monthly[i]}`), "", "alert", ...d.alerts.map((a) => `"${a}"`)];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    a.download = `miqyad_${d.company.toLowerCase().replace(/\W+/g, "_")}.csv`; a.click();
  };
  const save = async () => { await saveReview({ text: "operator:" + sel, decision: "note", note }); setSaved(true); };

  return (
    <>
      <Hero eyebrow="TGA Stage 3" title="Operators" lead="Open an operator to see its records, causes, trend and alerts with the reasons, in one place." />
      <main className="main">
        <div className="op">
          <aside className="card op__list">
            {list.map((r) => (
              <button key={r.company} className={"op__item" + (sel === r.company ? " is-on" : "")} onClick={() => setSel(r.company)}>
                <span className="op__ltr">{LETTERS[r.company] || "·"}</span>
                <span className="op__name">{nice(r.company)}</span>
                <i className={"op__dot op__dot--" + (r.status === "ALERTS RAISED" ? "w" : r.status === "CANNOT ASSESS" ? "m" : "o")} />
              </button>
            ))}
          </aside>

          {!d ? <p className="muted">Loading...</p> : (
            <section className="op__main">
              <div className="op__head">
                <div><h2>{nice(d.company)}</h2><span className="muted">DMV permit (list of Nov. 2026): <b>{PERMITS[LETTERS[d.company]] || "Not in the list"}</b> · Last 12 months counted from the operator's own last record</span></div>
                <div className="op__actions">
                  <span className={"badge " + (ST[d.status] || ST["CANNOT ASSESS"])[1]}>{(ST[d.status] || ST["CANNOT ASSESS"])[0]}</span>
                  <button className="btn" onClick={exportCsv}>Export summary</button>
                </div>
              </div>

              <div className="mini">
                <div><b>{d.records.toLocaleString()}</b><span>Records in total</span></div>
                <div><b>{d.recent_12m.toLocaleString()}</b><span>Last 12 months</span></div>
                <div><b>{row.previous_12m != null ? Number(row.previous_12m).toLocaleString() : "-"}</b><span>Previous 12 months</span></div>
                <div><b>{d.pending_review}</b><span>Descriptions to review</span></div>
              </div>

              <div className="card">
                <div className="card__head"><span>Records per month</span></div>
                <LineChart labels={d.months} height={220} yLabel="Records per month" series={[{ name: "Records", color: "#5F9B8C", width: 3, values: d.monthly }]} />
              </div>

              <div className="grid2 grid2--b">
                <div className="card">
                  <div className="card__head"><span>Causes in the last 12 months</span></div>
                  <ul className="bars">
                    {d.causes.map((c) => (
                      <li key={c.category}>
                        <span className="bars__name"><i className="dot" style={{ background: CATEGORY_COLOR[c.category] }} />{c.category}</span>
                        <span className="bars__track"><span className="bars__fill" style={{ width: c.share + "%", background: CATEGORY_COLOR[c.category] }} /></span>
                        <span className="bars__val">{c.share}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card">
                  <div className="card__head"><span>Alerts and reasons</span></div>
                  {d.alerts.length === 0 ? <p className="muted">No alerts raised for this operator.</p> : (
                    <ul className="reasons">{d.alerts.map((a) => <li key={a}><i className="dot" style={{ background: "#FF7D2D" }} />{a}</li>)}</ul>
                  )}
                  <p className="note">For review only. The decision belongs to the authority.</p>
                </div>
              </div>

              <div className="grid2">
                <div className="card">
                  <div className="card__head"><span>Indicators against example criteria</span></div>
                  <table className="plain plain--tight ind">
                    <thead><tr><th>Indicator</th><th>Value</th><th>Example criterion</th><th>Status</th></tr></thead>
                    <tbody>{d.indicators.map((x) => (
                      <tr key={x.name}><td>{x.name}</td><td><b>{x.value}</b></td><td className="op__txt">{x.criterion}</td>
                        <td><span className={"badge " + IND[x.status][1]}>{IND[x.status][0]}</span></td></tr>
                    ))}</tbody>
                  </table>
                  <p className="note">The criteria are examples set by the project team. They are not TGA criteria.</p>
                </div>
                <div className="card score">
                  <div className="card__head"><span>Readiness score</span><i className="badge badge--muted">Planned</i></div>
                  <div className="score__gauge"><svg viewBox="0 0 120 70"><path d="M10 62 A50 50 0 0 1 110 62" /></svg><b>-</b><span>out of 100</span></div>
                  <p className="note">A similarity-based score is the planned next step. It is not calculated in this prototype, because the criteria of the TGA are not available yet.</p>
                </div>
              </div>

              <div className="card">
                <div className="card__head"><span>Latest records</span></div>
                <table className="plain plain--tight">
                  <thead><tr><th>Date</th><th>Cause</th><th>Description</th></tr></thead>
                  <tbody>{d.examples.map((e, i) => (
                    <tr key={i}><td>{e.date}</td><td><i className="dot" style={{ background: CATEGORY_COLOR[e.label] }} /> {e.label}</td><td className="op__txt">{e.text}</td></tr>
                  ))}</tbody>
                </table>
              </div>

              <div className="grid2 grid2--b">
                <div className="card rec">
                  <div className="card__head"><span>Assessment note</span></div>
                  <p className="rec__txt">{d.recommendation}</p>
                  <p className="rec__sub">This note supports the TGA evaluation and does not replace the final regulatory decision.</p>
                </div>
                <div className="card">
                  <div className="card__head"><span>Reviewer view</span>{saved && <small>Saved</small>}</div>
                  <ul className="chk">
                    {["Review the analysis and the supporting data", "Review the indicators against the criteria", "Add reviewer notes"].map((t, i) => (
                      <li key={t}><label><input type="checkbox" checked={chk[i]} onChange={() => setChk(chk.map((v, j) => (j === i ? !v : v)))} /> {t}</label></li>
                    ))}
                  </ul>
                  <textarea className="qc__ta" rows={3} value={note} onChange={(e) => { setNote(e.target.value); setSaved(false); }} placeholder="Write a note for this operator (kept in the review log)" />
                  <div className="qc__row">
                    <button className="btn btn--primary" onClick={save} disabled={!note.trim()}>Save note</button>
                    <button className="btn" onClick={exportCsv}>Export summary</button>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>
    </>
  );
}

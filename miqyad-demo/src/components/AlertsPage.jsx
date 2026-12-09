import { useEffect, useState } from "react";
import Hero from "./Hero.jsx";
import { getCompanies, getSmallCompanies } from "../lib/api.js";
import { CATEGORY_COLOR, LETTERS } from "../lib/data.js";

const SPECIAL = { "MOTIONAL AD": "Motional", "AIMOTIVE": "aiMotive", "EASYMILE": "EasyMile", "IMAGRY": "Imagry", "QUALCOMM": "Qualcomm" };
const nice = (s) => SPECIAL[s] || s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const STATUS = {
  "ALERTS RAISED": { label: "Alerts raised", cls: "badge--warn" },
  "CANNOT ASSESS": { label: "Cannot assess", cls: "badge--muted" },
  "NO ALERTS RAISED": { label: "No alerts raised", cls: "badge--ok" },
};

export default function AlertsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [small, setSmall] = useState([]);

  useEffect(() => {
    getCompanies().then(setData).catch((e) => setError(e.message + ". Is the server running?"));
    getSmallCompanies().then(setSmall);
  }, []);

  if (error) return <main className="main"><p className="error">{error}</p></main>;
  if (!data) return <main className="main"><p className="muted">Loading...</p></main>;

  const rows = data.companies;
  const count = (s) => rows.filter((r) => r.status === s).length;
  const shown = filter === "ALL" ? rows : rows.filter((r) => r.status === filter);
  const maxv = Math.max(...rows.map((r) => Math.max(r.recent_12m, r.previous_12m)));

  return (
    <>
      <Hero eyebrow="TGA Stage 3" title="Alerts for each company"
        lead="Simple rules turn the records of a company into notes for review. The thresholds are examples set by the project team, and they are not criteria of the authority." />

      <main className="main">
        <div className="stats">
          {[["ALERTS RAISED", "stat--warn", "Alerts raised"], ["CANNOT ASSESS", "stat--muted", "Cannot assess"], ["NO ALERTS RAISED", "stat--ok", "No alerts raised"], ["ALL", "", "Companies with 100 records or more"]].map(([k, cls, label]) => (
            <button key={k} className={"stat " + cls + (filter === k ? " is-on" : "")} onClick={() => { setFilter(k); setOpen(null); }} aria-pressed={filter === k}>
              <b>{k === "ALL" ? rows.length : count(k)}</b><span>{label}</span>
            </button>
          ))}
        </div>

        <div className="card table">
          <div className="table__bar">
            <div className="filters" role="tablist">
              {[["ALL", "All"], ["ALERTS RAISED", "Alerts raised"], ["CANNOT ASSESS", "Cannot assess"], ["NO ALERTS RAISED", "No alerts raised"]].map(([k, l]) => (
                <button key={k} className={"filter" + (filter === k ? " is-on" : "")} onClick={() => { setFilter(k); setOpen(null); }}>{l}</button>
              ))}
            </div>
            <small className="muted">Click a company to see the reasons</small>
          </div>

          <div className="thead"><span>Company</span><span>Status</span><span>Records: last 12 months vs previous</span><span>Main cause</span><span /></div>
          {shown.length === 0 && <div className="none">No company in this group.</div>}
          {shown.map((r) => {
            const list = r.alerts ? String(r.alerts).split(" | ") : [];
            const st = STATUS[r.status] || STATUS["NO ALERTS RAISED"];
            const ratio = r.previous_12m > 0 ? r.recent_12m / r.previous_12m : null;
            const isOpen = open === r.company;
            return (
              <div key={r.company} className="trow-wrap">
                <button className="trow" onClick={() => setOpen(isOpen ? null : r.company)} aria-expanded={isOpen}>
                  <span className="company"><span className="letter">{LETTERS[r.company]}</span>{nice(r.company)}</span>
                  <span><i className={"badge " + st.cls}>{st.label}</i></span>
                  <span className="minibars">
                    <span className="minibars__row"><em style={{ width: (r.recent_12m / maxv) * 100 + "%" }} /><b>{r.recent_12m}</b></span>
                    <span className="minibars__row is-prev"><em style={{ width: (r.previous_12m / maxv) * 100 + "%" }} /><b>{r.previous_12m}</b></span>
                    {ratio && <small className={ratio > 1 ? "up" : "down"}>{ratio > 1 ? "▲" : "▼"} x{ratio.toFixed(2)}</small>}
                  </span>
                  <span className="cause"><i style={{ background: CATEGORY_COLOR[r.top_cause] }} />{r.top_cause} <small className="muted">{Number(r["top_cause_%"]).toFixed(1)}%</small></span>
                  <span className="chev">{isOpen ? "–" : "+"}</span>
                </button>
                {isOpen && (
                  <div className="detail">
                    <div className="eyebrow">{r.status === "CANNOT ASSESS" ? "Why it cannot be assessed" : "Alerts"}</div>
                    <ul>{list.map((a, k) => <li key={k}>{a}</li>)}</ul>
                    <small className="muted">Last record: {r.last_record}</small>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {small.length > 0 && (
          <div className="card small">
            <div className="small__head">
              <h3>Not enough records</h3>
              <p className="muted">{small.length} other companies have fewer than 100 records, so Miqyad does not assess them. They are shown here so that every company in the data is listed.</p>
            </div>
            <div className="small__grid">
              {small.map((c) => (
                <div key={c.company} className="small__item">
                  <b>{nice(c.company)}</b>
                  <span>{c.records} records</span>
                  <small className="muted">Last record: {c.last_record}</small>
                </div>
              ))}
            </div>
          </div>
        )}
        <p className="note">{data.review_note} Dark bar: last 12 months. Light bar: the 12 months before.</p>
      </main>
    </>
  );
}

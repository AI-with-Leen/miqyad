import { useEffect, useState } from "react";
import { LineChart } from "./Charts.jsx";
import { Icon } from "./Icons.jsx";
import CountUp from "./CountUp.jsx";
import RoadScene from "./RoadScene.jsx";
import { getCompanies, getMonthly } from "../lib/api.js";
import { useSubs } from "../lib/store.js";
import { RESULT } from "./SubmissionView.jsx";
import { CATEGORY_COLOR, YEAR_SHARE } from "../lib/data.js";

import { nice } from "../lib/store.js";

function Kpi({ icon, tone, value, label, sub, onClick }) {
  return (
    <button className={"dk dk--" + tone} onClick={onClick}>
      <span className="dk__ic"><Icon name={icon} size={20} /></span>
      <span className="dk__v"><CountUp value={value} /></span>
      <span className="dk__l">{label}</span>
      {sub && <span className="dk__s">{sub}</span>}
    </button>
  );
}

function Recent({ go }) {
  const subs = useSubs().slice(0, 4);
  return (
    <div className="card">
      <div className="card__head"><span>Recent requests</span><button className="link" onClick={() => go("requests")}>All →</button></div>
      {subs.length === 0 ? <p className="muted">No requests yet. They appear here when an operator submits a report.</p> : (
        <ul className="att">
          {subs.map((x) => (
            <li key={x.id} onClick={() => go("requests", x.id)}>
              <div><b>{x.id} · {nice(x.operator)}</b><small>{x.alerts.length ? x.alerts[0] : "No alerts"} · {x.submittedAt}</small></div>
              <span className={"badge " + RESULT[x.result][1]}>{RESULT[x.result][0]}</span>
            </li>))}
        </ul>)}
    </div>
  );
}

export default function Home({ go }) {
  const [co, setCo] = useState(null);
  const [m, setM] = useState(null);
  const [err, setErr] = useState("");
  const openCount = useSubs().filter((x) => x.status !== "Reviewed").length;
  useEffect(() => {
    getCompanies().then(setCo).catch((e) => setErr(e.message));
    getMonthly().then(setM).catch((e) => setErr(e.message));
  }, []);

  if (err) return <main className="main"><p className="error">{err}. Is the server running?</p></main>;
  if (!co || !m) return <main className="main"><p className="muted">Loading...</p></main>;

  const rows = co.companies;
  const n = (s) => rows.filter((r) => r.status === s).length;
  const flagged = rows.filter((r) => r.status === "ALERTS RAISED").sort((a, b) => b.recent_12m - a.recent_12m);
  const labels = m.months.slice(-24);

  return (
    <>
      <header className="ph">
        <span className="ph__eyebrow">Dashboard</span>
        <h1>Operational safety overview</h1>
        <p>Disengagement reports of autonomous vehicles in California, 2021 to 2024.</p>
        <RoadScene />
      </header>

      <main className="main">
        <div className="dks">
          <Kpi icon="chart" tone="teal" value="12,726" label="Records" sub="After removing repeats" onClick={() => go("trends")} />
          <Kpi icon="dashboard" tone="navy" value={rows.length} label="Companies monitored" sub="100 records or more" onClick={() => go("alerts")} />
          <Kpi icon="bell" tone="orange" value={n("ALERTS RAISED")} label="Alerts raised" sub="Open the alerts" onClick={() => go("alerts")} />
          <Kpi icon="info" tone="gray" value={n("CANNOT ASSESS")} label="Cannot assess" sub="Not enough data" onClick={() => go("alerts")} />
          <Kpi icon="inbox" tone="green" value={openCount} label="Open requests" sub="Reports to review" onClick={() => go("requests")} />
        </div>

        <div className="grid2">
          <div className="card">
            <div className="card__head"><span>Reports per month</span><button className="link" onClick={() => go("trends")}>Trends →</button></div>
            <LineChart labels={labels} height={330} yLabel="Records per month"
              series={[{ name: "Records", color: "#5F9B8C", width: 3, values: m.records.slice(-24) }]} />
          </div>

          <div className="card">
            <div className="card__head"><span>Needs attention</span><button className="link" onClick={() => go("alerts")}>All alerts →</button></div>
            <ul className="att">
              {flagged.slice(0, 6).map((r) => (
                <li key={r.company} onClick={() => go("operators", r.company)}>
                  <div><b>{nice(r.company)}</b><small>{r.alerts.split(" | ").length} alerts · top cause {r.top_cause}</small></div>
                  <span className="badge badge--warn">{r.recent_12m.toLocaleString()}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid2 grid2--b">
          <Recent go={go} />
          <div className="card">
            <div className="card__head"><span>Main causes, 2021 vs 2024</span><button className="link" onClick={() => go("trends")}>Details →</button></div>
            <ul className="bars">
              {Object.entries(YEAR_SHARE).slice(0, 6).map(([c, v]) => (
                <li key={c}>
                  <span className="bars__name"><i className="dot" style={{ background: CATEGORY_COLOR[c] }} />{c}</span>
                  <span className="bars__track"><span className="bars__fill" style={{ width: v[3] * 3 + "%", background: CATEGORY_COLOR[c] }} /></span>
                  <span className="bars__val">{v[0]}% → {v[3]}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </>
  );
}

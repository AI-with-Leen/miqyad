import { useEffect, useState } from "react";
import Hero from "./Hero.jsx";
import { Icon } from "./Icons.jsx";
import { getCompanies } from "../lib/api.js";
import { LETTERS, PERMITS } from "../lib/data.js";
import { useSubs, nice } from "../lib/store.js";
import { STATUS } from "./SubmissionView.jsx";

export default function OperatorHome({ me, go }) {
  const [co, setCo] = useState(null);
  const subs = useSubs().filter((s) => s.operator === me);
  useEffect(() => { getCompanies().then(setCo).catch(() => {}); }, []);
  const row = co && co.companies.find((r) => r.company === me);
  const last = subs[0];
  const steps = [["upload", "Upload", "Send the disengagement report as a CSV file"], ["check-circle", "Check", "Miqyad classifies every row and runs the checks"], ["briefcase", "Submit", "The report goes to the TGA reviewer"], ["bell", "Follow", "See the status and answer questions"]];

  return (
    <>
      <Hero eyebrow="Operator portal" title={nice(me)} lead="" />
      <main className="main">
        <div className="grid2">
          <div className="card">
            <div className="card__head"><span>How it works</span></div>
            <ol className="flow flow--list">
              {steps.map(([ic, t, d], i) => (<li key={t}><span className="flow__n">{i + 1}</span><span><b>{t}</b><small>{d}</small></span></li>))}
            </ol>
            <div className="qc__row mt2"><button className="btn btn--primary" onClick={() => go("submit")}>Submit a report</button></div>
          </div>
          <div className="stack">
            <div className="card">
              <div className="card__head"><span>Last submission</span><button className="link" onClick={() => go("mine")}>All →</button></div>
              {last ? (
                <p className="lastsub"><b>{last.id}</b> · {last.submittedAt}<br /><span className={"badge " + STATUS[last.status]}>{last.status}</span></p>
              ) : <p className="muted">No submissions yet.</p>}
            </div>
            <div className="card">
              <div className="card__head"><span>Your public record (DMV data)</span></div>
              {row ? (
                <ul className="facts">
                  <li><span>Operator</span><b>{LETTERS[me] || "·"} · {nice(me)}</b></li>
                  <li><span>Records, last 12 months</span><b>{row.recent_12m.toLocaleString()}</b></li>
                  <li><span>Main cause</span><b>{row.top_cause}</b></li>
                  <li><span>Highest DMV permit (Nov. 2026)</span><b>{PERMITS[LETTERS[me]] || "No permit listed"}</b></li>
                </ul>
              ) : <p className="muted">Loading...</p>}
            </div>
          </div>
        </div>
        <p className="note">Demo: you act as one operator, chosen at the left. Submissions are kept in this browser only.</p>
      </main>
    </>
  );
}

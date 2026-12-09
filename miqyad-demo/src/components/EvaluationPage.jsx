import { useEffect, useState } from "react";
import Hero from "./Hero.jsx";
import { getCompanies } from "../lib/api.js";
import { LETTERS, PERMITS, HIDDEN, THRESHOLDS, LIMITS } from "../lib/data.js";

export default function EvaluationPage({ go }) {
  const [data, setData] = useState(null);
  useEffect(() => { getCompanies().then(setData).catch(() => setData({ companies: [] })); }, []);
  const rows = (data?.companies || []).map((r) => ({ ...r, letter: LETTERS[r.company] })).filter((r) => r.letter).sort((a, b) => a.letter.localeCompare(b.letter));

  return (
    <>
      <Hero eyebrow="TGA Stage 3" title="How the work was evaluated"
        lead="The alerts were checked in three ways. The classifier was also tested on data it had not seen." />
      <main className="main">
        <div className="three">
          <div className="card mini"><b>1</b><h3>Consistency with the DMV permits</h3><p>The companies were compared with the permits listed by the DMV. The comparison is only descriptive.</p></div>
          <div className="card mini"><b>2</b><h3>Stability</h3><p>The alerts were repeated with and without the removal of repeated records, and the result was the same for the 13 companies.</p></div>
          <div className="card mini"><b>3</b><h3>Interpretability</h3><p>Every alert is given with its reason. <button className="link" onClick={() => go("alerts")}>See the reasons →</button></p></div>
        </div>

        <div className="card">
          <div className="card__head"><span>Alerts compared with the permits listed by the DMV</span><small>DMV list, November 2026</small></div>
          <table className="plain">
            <thead><tr><th>Company</th><th>Result</th><th>Highest permit in the DMV list</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.letter}>
                <td><span className="letter">{r.letter}</span>{r.company.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}</td>
                <td><i className={"badge " + (r.status === "ALERTS RAISED" ? "badge--warn" : "badge--muted")}>{r.status === "ALERTS RAISED" ? "Alerts raised" : "Cannot assess"}</i></td>
                <td>{PERMITS[r.letter]}</td>
              </tr>))}</tbody>
          </table>
          <p className="note">An alert does not mean that a company is not ready. For example, a company with a driverless deployment permit can still have alerts. The permit decisions depend on more than the disengagement records, so this table does not show that the alerts predict the permits.</p>
        </div>

        <h2 className="h2">Tests of the classifier (Objective 1)</h2>
        <div className="three">
          <div className="card mini"><b>97.2%</b><h3>Test over time</h3><p>Trained on 2021 to 2023 and tested on 2024. On descriptions not seen before, the accuracy was 82.6%.</p></div>
          <div className="card mini"><b>40.5%</b><h3>One company left out</h3><p>Accuracy over all records when a company is not in the training. The mean over the companies was 61.7%.</p></div>
          <div className="card mini"><b>25 to 61%</b><h3>One category hidden</h3><p>Share of the hidden category that was flagged for review, depending on the category.</p></div>
        </div>
        <div className="two">
          <div className="card">
            <div className="card__head"><span>Accuracy for each company left out</span></div>
            <img className="figure" src="/fig_loco.png" alt="Leave one company out accuracy" />
          </div>
          <div className="stack">
            <div className="card">
              <div className="card__head"><span>One category hidden</span><small>Threshold 0.5</small></div>
              <table className="plain plain--tight">
                <thead><tr><th>Hidden category</th><th>Flagged (%)</th><th>False alarms (%)</th></tr></thead>
                <tbody>{HIDDEN.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[2].toFixed(1)}</td><td>{r[3].toFixed(1)}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="card">
              <div className="card__head"><span>Confidence threshold</span></div>
              <table className="plain plain--tight">
                <thead><tr><th>Threshold</th><th>Sent to review</th><th>Accuracy on the rest</th></tr></thead>
                <tbody>{THRESHOLDS.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card__head"><span>Limitations</span></div>
          <ul className="limits">{LIMITS.map((l) => <li key={l}>{l}</li>)}</ul>
        </div>
      </main>
    </>
  );
}

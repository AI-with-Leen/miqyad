import Hero from "./Hero.jsx";
import { Icon } from "./Icons.jsx";

const FLOW = [
  ["upload", "Receive", "The operator report arrives as a file."],
  ["layers", "Analyze", "Causes are classified and trends are calculated."],
  ["bell", "Alert", "Simple rules give alerts with reasons."],
  ["eye", "Review", "A person confirms the uncertain cases."],
  ["check-circle", "Decide", "The authority decides. Miqyad only gives evidence."],
];
const BUILT = [
  ["Classify the cause of a description", "Eight categories with a confidence score"],
  ["Trends and forecasting test", "Monthly records and the share of each cause"],
  ["Alerts with reasons", "Example rules for 13 operators"],
  ["Operator profile", "Records, causes, alerts and notes in one page"],
  ["Review queue", "209 uncertain descriptions, decisions saved in a log"],
  ["New report", "Upload a CSV and get the classification"],
];
const NEXT = [
  ["Readiness score and recommendation", "Similarity-based score, the second part of Objective 3"],
  ["Saudi operator data", "Replace the California data, including Arabic descriptions"],
  ["The authority's criteria", "Replace our example thresholds with the official ones"],
  ["Accounts and roles", "Reviewers, supervisors and an audit trail"],
  ["Learning from reviews", "Retrain the model from the reviewers' decisions"],
  ["Report for decision", "A PDF evidence pack for each operator"],
];

export default function RoadmapPage() {
  return (
    <>
      <Hero eyebrow="Project" title="Roadmap" lead="What works in this prototype, and what comes next to serve the authority." />
      <main className="main">
        <div className="card">
          <div className="card__head"><span>How Miqyad fits the work of the authority</span></div>
          <ol className="rm__flow">
            {FLOW.map(([ic, t, d], i) => (
              <li key={t}><span className="rm__ic"><Icon name={ic} size={20} /></span><b>{t}</b><span>{d}</span>{i < FLOW.length - 1 && <em>→</em>}</li>
            ))}
          </ol>
        </div>
        <div className="grid2 grid2--b">
          <div className="card">
            <div className="card__head"><span>Working now</span><i className="badge badge--ok">Built</i></div>
            <ul className="rm__list">{BUILT.map(([t, d]) => <li key={t}><Icon name="check-circle" size={18} /><div><b>{t}</b><span>{d}</span></div></li>)}</ul>
          </div>
          <div className="card">
            <div className="card__head"><span>Next steps</span><i className="badge badge--muted">Planned</i></div>
            <ul className="rm__list rm__list--next">{NEXT.map(([t, d]) => <li key={t}><Icon name="clock" size={18} /><div><b>{t}</b><span>{d}</span></div></li>)}</ul>
          </div>
        </div>
        <p className="note">Planned items are not part of this prototype. The alerts use example thresholds set by the project team.</p>
      </main>
    </>
  );
}

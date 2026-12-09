import { FACTS } from "../lib/data.js";

// Page header (title, short text and optional numbers)
export default function Hero({ eyebrow, title, lead, facts = false }) {
  return (
    <header className="ph">
      <span className="ph__eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      {lead && <p>{lead}</p>}
      {facts && (
        <div className="kpis">
          {FACTS.map((f) => (
            <div key={f.l} className="kpi"><b>{f.n}</b><span>{f.l}</span></div>
          ))}
        </div>
      )}
    </header>
  );
}

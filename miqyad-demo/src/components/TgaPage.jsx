import { useEffect, useState } from "react";
import Hero from "./Hero.jsx";
import { Icon } from "./Icons.jsx";
import { getCompanies } from "../lib/api.js";

const STAGES = [
  {
    n: 1, icon: "file", short: "Application", title: "Application and conditions", state: "out", badge: "Outside the project",
    tga: ["The company submits an application", "The company meets the required conditions", "A restricted license is issued, and it does not yet allow operating the service"],
    gives: [], need: [],
    note: "This stage covers formal and administrative procedures. The project does not cover it, as stated in Section 2.1.3 of the report.",
  },
  {
    n: 2, icon: "upload", short: "Safety data", title: "Trial period and safety data", state: "ok", badge: "Covered",
    tga: ["The company passes the vehicle trial period", "The company submits the safety study data", "The TGA gives its approval to proceed"],
    gives: [
      ["upload", "New report", "Receive the submitted file and classify every row", "upload"],
      ["inbox", "Review queue", "A person confirms the descriptions the model is unsure about", "review"],
      ["chat", "Classify", "Check the cause of any single description", "classify"],
      ["chart", "Trends", "See how the records and the causes change over time", "trends"],
    ],
    need: ["Real Saudi submissions, including Arabic descriptions", "Labels reviewed by a second person", "A model that learns from the reviewers' decisions"],
    law: ["Article 17 (items 24 and 25): the operator submits periodic operational performance reports that reflect the safety of the autonomous driving technology", "Articles 3 and 12: the vehicle passes the trial period, and the TGA may ask to repeat it"],
    metrics: () => [["12,726", "Records analyzed"], ["8", "Cause categories"], ["209", "Descriptions to review"]],
  },
  {
    n: 3, icon: "eye", short: "Evaluation", title: "Operation and performance evaluation", state: "part", badge: "Evidence built, score planned",
    tga: ["The company operates with a safety operator inside the vehicle", "The TGA evaluates the performance of the vehicle", "The company may request to operate without the safety operator", "The TGA makes the final decision"],
    gives: [
      ["building", "Operators", "A profile for each operator: records, causes and notes", "operators"],
      ["bell", "Alerts", "Alerts with reasons, for a person to review", "alerts"],
      ["check-circle", "Evaluation", "How the alerts were checked, and the limits", "evaluation"],
      ["clock", "Readiness score", "Similarity-based score and recommendation. Planned", null],
    ],
    need: ["Readiness score and recommendation (second part of Objective 3)", "The TGA's own criteria in place of our example thresholds", "Saudi operator data"],
    law: ["Article 10: the TGA approves or rejects operation without a safety operator, based on its assessment and the operational performance reports", "Article 27: the operator stops the vehicles and notifies the TGA when a defect, a repeated accident or a cyber threat appears"],
    metrics: (c) => [[c ? c.operators : "13", "Operators monitored"], [c ? c.alerts : "9", "Alerts raised"], [c ? c.cannot : "4", "Cannot assess"]],
  },
];

export default function TgaPage({ go }) {
  const [sel, setSel] = useState(2);
  const [c, setC] = useState(null);
  useEffect(() => {
    getCompanies().then((r) => {
      const n = (s) => r.companies.filter((x) => x.status === s).length;
      setC({ operators: r.companies.length, alerts: n("ALERTS RAISED"), cannot: n("CANNOT ASSESS") });
    }).catch(() => {});
  }, []);
  const s = STAGES.find((x) => x.n === sel);

  return (
    <>
      <Hero eyebrow="Project" title="Miqyad and the TGA" lead="The Transport General Authority grants a license in three stages. Choose a stage to see what the TGA does, what Miqyad gives, and what is still needed." />
      <main className="main">
        <ol className="jr" role="tablist" aria-label="TGA licensing stages">
          {STAGES.map((x, i) => (
            <li key={x.n} className={"jr__item jr__item--" + x.state + (sel === x.n ? " is-on" : "")}>
              <button role="tab" aria-selected={sel === x.n} onClick={() => setSel(x.n)}>
                <span className="jr__node"><Icon name={x.icon} size={22} /></span>
                <span className="jr__txt">
                  <small>Stage {x.n}</small>
                  <b>{x.short}</b>
                  <i className={"badge " + (x.state === "ok" ? "badge--ok" : x.state === "part" ? "badge--muted" : "badge--gray")}>{x.badge}</i>
                </span>
              </button>
              {i < STAGES.length - 1 && <span className="jr__line"><span /></span>}
            </li>
          ))}
        </ol>

        <div key={sel} className="card tg">
          <div className="tg__head">
            <div><span className="tg__eyebrow">TGA Stage {s.n}</span><h2>{s.title}</h2></div>
            {s.metrics && (
              <div className="tg__metrics">
                {s.metrics(c).map(([v, l]) => <div key={l}><b>{v}</b><span>{l}</span></div>)}
              </div>
            )}
          </div>

          {s.state === "out" ? (
            <div className="tg__out">
              <ol className="tg__steps">{s.tga.map((t, i) => <li key={t}><span>{i + 1}</span>{t}</li>)}</ol>
              <p className="tg__note"><Icon name="info" size={18} />{s.note}</p>
            </div>
          ) : (
            <div className="tg__cols">
              <section>
                <h3 className="tg__h"><Icon name="building" size={16} />What the TGA does</h3>
                <ol className="tg__steps">{s.tga.map((t, i) => <li key={t}><span>{i + 1}</span>{t}</li>)}</ol>
                {s.law && (
                  <div className="tg__law">
                    <b>In the draft regulation</b>
                    <ul>{s.law.map((t) => <li key={t}>{t}</li>)}</ul>
                    <small>Draft published for consultation on the Istitlaa platform, Sep. to Oct. 2026.</small>
                  </div>
                )}
              </section>
              <section>
                <h3 className="tg__h tg__h--ok"><Icon name="check-circle" size={16} />What Miqyad gives</h3>
                <div className="tg__feats">
                  {s.gives.map(([ic, t, d, page]) => (
                    <button key={t} className={"tg__feat" + (page ? "" : " is-planned")} onClick={() => page && go(page)} disabled={!page}>
                      <span className="tg__ic"><Icon name={ic} size={18} /></span>
                      <span><b>{t}</b><small>{d}</small></span>
                      {page ? <em>Open →</em> : <i className="badge badge--muted">Planned</i>}
                    </button>
                  ))}
                </div>
              </section>
              <section>
                <h3 className="tg__h tg__h--warn"><Icon name="clock" size={16} />Still needed</h3>
                <ul className="tg__need">{s.need.map((t) => <li key={t}>{t}</li>)}</ul>
              </section>
            </div>
          )}
        </div>

        <div className="tg__decision"><Icon name="check-circle" size={20} /><span><b>The decision belongs to the TGA.</b> Miqyad only gives evidence for a person to review. It does not approve or reject an operator.</span></div>
      </main>
    </>
  );
}

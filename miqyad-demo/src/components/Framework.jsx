import { OBJECTIVES } from "../lib/data.js";

function Flow() {
  return (
    <div className="card flow">
      <div className="card__head"><span>The framework in two stages</span><small>Group 10 · Chapter 3</small></div>
      <div className="flow__row">
        <div className="flow__data"><b>Data</b><span>California DMV disengagement reports, 2021 to 2024</span></div>
        <div className="flow__arrow" aria-hidden>→</div>

        <div className="flow__stage">
          <div className="flow__title"><em>Stage 1</em> Analyze the safety data</div>
          <div className="flow__items">
            <div className="flow__item"><b>Objective 1</b>NLP classification of the causes</div>
            <div className="flow__item"><b>Objective 2</b>Time-series analysis and forecasting</div>
          </div>
          <div className="flow__tga">Supports TGA Stage 2: analysis of the submitted safety data</div>
        </div>
        <div className="flow__arrow" aria-hidden>→</div>

        <div className="flow__stage">
          <div className="flow__title"><em>Stage 2</em> Support the readiness assessment</div>
          <div className="flow__items">
            <div className="flow__item"><b>Objective 3</b>Alerts with reasons <i className="tag tag--ok">built</i></div>
            <div className="flow__item flow__item--planned"><b>Objective 3</b>Similarity-based score and recommendation <i className="tag">planned</i></div>
          </div>
          <div className="flow__tga">Supports TGA Stage 3: evaluation before a decision on operator removal</div>
        </div>
        <div className="flow__arrow" aria-hidden>→</div>
        <div className="flow__data flow__data--end"><b>Decision</b><span>The TGA decides. The system only gives evidence.</span></div>
      </div>
      <div className="flow__eval"><b>Objective 4</b> Evaluation of the readiness assessment: consistency with the DMV permits, stability, interpretability, and the limitations of non-Saudi data</div>
    </div>
  );
}

export default function Framework({ go }) {
  return (
    <>
      <Flow />
        <h2 className="h2">The four objectives and where to see them</h2>
        <div className="objs">
          {OBJECTIVES.map((o) => (
            <article key={o.n} className="obj">
              <div className="obj__top"><span className="obj__n">{o.n}</span><span className="obj__stage">{o.stage}</span>
                <i className={"tag tag--" + o.status.cls}>{o.status.label}</i></div>
              <h3>{o.title}</h3>
              <p>{o.result}</p>
              <div className="obj__foot">
                <small>{o.section}</small>
                <button className="link" onClick={() => go(o.page)}>Open the page →</button>
              </div>
            </article>
          ))}
        </div>
    </>
  );
}

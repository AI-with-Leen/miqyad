import { useState } from "react";
import Hero from "./Hero.jsx";
import { classify } from "../lib/api.js";
import { CATEGORY_INFO, CATEGORY_COLOR, EXAMPLES } from "../lib/data.js";

function Dot({ cat }) {
  return <i className="dot" style={{ background: CATEGORY_COLOR[cat] || "#999" }} />;
}

function Result({ r }) {
  const pct = Math.round(r.confidence * 100);
  return (
    <div className="card result">
      <div className="card__head"><span>Result</span></div>
      <div className="result__head">
        <div>
          <div className="eyebrow">Predicted cause</div>
          <div className="result__cat"><Dot cat={r.category} />{r.category}</div>
          <p className="muted">{CATEGORY_INFO[r.category]}</p>
        </div>
        <div className="gauge" style={{ "--p": pct }} aria-label={"Confidence " + pct + "%"}>
          <span>{pct}%</span>
          <small>confidence</small>
        </div>
      </div>

      {r.needs_review ? (
        <div className="banner banner--review"><b>Sent to human review.</b> The confidence is below 0.5, so a person should read this description.</div>
      ) : (
        <div className="banner banner--ok"><b>Above the review threshold (0.5).</b> The system does not ask for a review.</div>
      )}

      <div className="eyebrow mt">Top three categories</div>
      <ul className="bars">
        {r.top3.map((t, i) => (
          <li key={t.category}>
            <span className="bars__name"><Dot cat={t.category} />{t.category}</span>
            <span className="bars__track"><span className="bars__fill" style={{ width: Math.max(2, t.probability * 100) + "%", background: CATEGORY_COLOR[t.category], opacity: i === 0 ? 1 : 0.7 }} /></span>
            <span className="bars__val">{(t.probability * 100).toFixed(0)}%</span>
          </li>
        ))}
      </ul>
      <p className="note">{r.note}</p>
    </div>
  );
}

export default function ClassifyPage() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  async function run(value = text) {
    const t = value.trim();
    if (!t) return;
    setBusy(true); setError("");
    try {
      const r = await classify(t);
      setResult(r);
      setHistory((h) => [{ text: t, category: r.category, confidence: r.confidence, review: r.needs_review }, ...h].slice(0, 5));
    } catch (e) {
      setError(e.message + ". Is the server running? (python -m uvicorn api:app --port 8000)");
    } finally { setBusy(false); }
  }

  return (
    <>
      <Hero eyebrow="TGA Stage 2" title="Classify a disengagement"
        lead="Paste the written reason and get the cause category with the model confidence." />

      <main className="main">
        <div className="grid">
          <section className="col">
            <div className="card">
              <div className="card__head"><span>Try a description</span></div>
              <textarea id="desc" rows={6} value={text} onChange={(e) => setText(e.target.value)} aria-label="Description"
                placeholder="Example: The safety driver took control because the vehicle did not detect a cyclist." />
              <div className="row">
                <button className="btn btn--primary" disabled={busy || !text.trim()} onClick={() => run()}>{busy ? "Classifying..." : "Classify"}</button>
                <button className="btn" onClick={() => { setText(""); setResult(null); setError(""); }}>Clear</button>
              </div>
              {error && <p className="error">{error}</p>}
            </div>

            <div className="card">
              <div className="card__head"><span>Examples</span><small>Click one to classify it</small></div>
              <div className="chips">
                {EXAMPLES.map((ex, i) => (
                  <button key={i} className="chip" onClick={() => { setText(ex.text); run(ex.text); }}>
                    <span className={"chip__tag" + (ex.tag === "New sentence" ? " is-new" : "")}>{ex.tag}</span>
                    <span>{ex.text.length > 110 ? ex.text.slice(0, 110) + "..." : ex.text}</span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="col col--sticky">
            {result ? <Result r={result} /> : (
              <div className="card empty">
                <div className="empty__mark" aria-hidden>?</div>
                <p><b>The result appears here</b></p>
                <p className="muted">Write a new sentence, or click an example.</p>
              </div>
            )}

            {history.length > 0 && (
              <div className="card hist">
                <div className="card__head"><span>Last tries</span></div>
                <ul>
                  {history.map((h, i) => (
                    <li key={i}>
                      <span className="hist__text">{h.text.length > 64 ? h.text.slice(0, 64) + "..." : h.text}</span>
                      <span className={"pill " + (h.review ? "pill--warn" : "pill--ok")}>{h.category} · {Math.round(h.confidence * 100)}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

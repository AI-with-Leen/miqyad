import { useRef, useState } from "react";
import Hero from "./Hero.jsx";
import { uploadReport } from "../lib/api.js";
import { CATEGORY_COLOR } from "../lib/data.js";

export default function UploadPage() {
  const [res, setRes] = useState(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ref = useRef();

  const run = async (text, label) => {
    setBusy(true); setErr(""); setName(label);
    try { const r = await uploadReport(text); if (r.error) { setErr(r.error); setRes(null); } else setRes(r); }
    catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const onFile = (f) => { if (f) f.text().then((t) => run(t, f.name)); };
  const sample = () => fetch("/sample_report.csv").then((r) => r.text()).then((t) => run(t, "sample_report.csv"));
  const download = () => {
    const cols = [...res.columns, "category", "confidence", "needs_review"];
    const esc = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const csv = [cols.join(","), ...res.rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "miqyad_results.csv"; a.click();
  };
  const cats = res ? Object.entries(res.summary).sort((a, b) => b[1] - a[1]) : [];
  const byCo = res && res.columns.includes("company") ? Object.entries(res.rows.reduce((m, r) => { (m[r.company] ??= { n: 0, rv: 0 }); m[r.company].n++; if (r.needs_review) m[r.company].rv++; return m; }, {})) : [];

  return (
    <>
      <Hero eyebrow="TGA Stage 2" title="New report" lead="Upload the disengagement report of an operator (CSV with a description column). Miqyad classifies every row and marks the ones that need a person." />
      <main className="main">
        <div className="card up" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}>
          <div className="up__box">
            <b>Drop a CSV file here</b>
            <span>Columns: description (required), company and date (optional)</span>
            <div className="qc__row">
              <button className="btn btn--primary" onClick={() => ref.current.click()} disabled={busy}>Choose a file</button>
              <button className="btn" onClick={sample} disabled={busy}>Use the sample file</button>
              <a className="link" href="/sample_report.csv" download>Download the sample</a>
            </div>
            <input ref={ref} type="file" accept=".csv" hidden onChange={(e) => onFile(e.target.files[0])} />
          </div>
          {busy && <p className="muted">Analyzing...</p>}
          {err && <p className="error">{err}</p>}
        </div>

        {res && (
          <>
            <div className="mini mini--3 mt2">
              <div><b>{res.total}</b><span>Rows analyzed ({name})</span></div>
              <div><b>{res.total - res.needs_review}</b><span>Classified with confidence 0.5 or more</span></div>
              <div><b>{res.needs_review}</b><span>Need a person to review</span></div>
            </div>
            <div className="grid2 grid2--b">
              <div className="card">
                <div className="card__head"><span>Causes in this report</span></div>
                <ul className="bars">{cats.map(([c, n]) => (
                  <li key={c}><span className="bars__name"><i className="dot" style={{ background: CATEGORY_COLOR[c] }} />{c}</span>
                    <span className="bars__track"><span className="bars__fill" style={{ width: (n / res.total) * 100 + "%", background: CATEGORY_COLOR[c] }} /></span>
                    <span className="bars__val">{n}</span></li>))}</ul>
              </div>
              {byCo.length > 0 && (
                <div className="card">
                  <div className="card__head"><span>By operator</span></div>
                  <table className="plain plain--tight"><thead><tr><th>Operator</th><th>Rows</th><th>To review</th></tr></thead>
                    <tbody>{byCo.map(([c, v]) => <tr key={c}><td>{c}</td><td>{v.n}</td><td>{v.rv}</td></tr>)}</tbody></table>
                </div>
              )}
            </div>
            <div className="card">
              <div className="card__head"><span>Classified rows</span><button className="link" onClick={download}>Download results</button></div>
              <table className="plain plain--tight">
                <thead><tr><th>Description</th><th>Cause</th><th>Confidence</th><th></th></tr></thead>
                <tbody>{res.rows.slice(0, 60).map((r, i) => (
                  <tr key={i}><td className="op__txt">{r.description}</td>
                    <td><i className="dot" style={{ background: CATEGORY_COLOR[r.category] }} /> {r.category}</td>
                    <td>{Math.round(r.confidence * 100)}%</td>
                    <td>{r.needs_review && <span className="badge badge--warn">Review</span>}</td></tr>))}</tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </>
  );
}

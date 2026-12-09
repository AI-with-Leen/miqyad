import { useEffect, useState } from "react";
import Hero from "./Hero.jsx";
import { LineChart, Legend } from "./Charts.jsx";
import { getMonthly } from "../lib/api.js";
import { CATEGORY_COLOR, YEARS, YEAR_RECORDS, YEAR_SHARE, MAE } from "../lib/data.js";

export default function TrendsPage() {
  const [m, setM] = useState(null);
  const [error, setError] = useState("");
  const [show, setShow] = useState({ naive: true, ARIMA: true });
  const [cat, setCat] = useState(null);

  useEffect(() => { getMonthly().then(setM).catch((e) => setError(e.message + ". Is the server running?")); }, []);
  if (error) return <main className="main"><p className="error">{error}</p></main>;
  if (!m) return <main className="main"><p className="muted">Loading...</p></main>;

  const fc = m.forecast_test;
  const fcSeries = [
    { name: "Actual", color: "#233C4B", values: fc.map((r) => r.actual), dots: true },
    show.naive && { name: "Naive forecast", color: "#FF7D2D", dash: "6 5", values: fc.map((r) => r.naive) },
    show.ARIMA && { name: "ARIMA", color: "#5F9B8C", dash: "2 4", width: 3, values: fc.map((r) => r.ARIMA) },
  ].filter(Boolean);
  const best = (i) => Math.min(...MAE.map((r) => r[i]));

  return (
    <>
      <Hero eyebrow="TGA Stage 2" title="How the records change over time"
        lead="Records per month and per year, the share of each cause, and a test of four forecasting models over the last twelve months." />
      <main className="main">
        <div className="card">
          <div className="card__head"><span>Records per month</span><small>December 2020 to November 2024, repeated records removed</small></div>
          <LineChart labels={m.months} series={[{ name: "Records", color: "#233C4B", values: m.records }]} yLabel="Records per month" />
        </div>

        <div className="two">
          <div className="card">
            <div className="card__head"><span>Records per reporting year</span></div>
            <div className="yearbars">
              {YEARS.map((y, i) => (
                <div key={y}><div className="yearbars__col"><em style={{ height: (YEAR_RECORDS[i] / 5200) * 100 + "%" }}><b>{YEAR_RECORDS[i].toLocaleString()}</b></em></div><span>{y}</span></div>
              ))}
            </div>
            <p className="note">The numbers rose until 2022 and then fell. Part of the fall may be because some companies stopped appearing in the records.</p>
          </div>

          <div className="card">
            <div className="card__head"><span>Share of each cause per year (%)</span><small>Click a cause to follow it</small></div>
            <div className="share">
              {Object.entries(YEAR_SHARE).map(([name, vals]) => (
                <button key={name} className={"share__row" + (cat && cat !== name ? " is-dim" : "")} onClick={() => setCat(cat === name ? null : name)}>
                  <span className="share__name"><i style={{ background: CATEGORY_COLOR[name] }} />{name}</span>
                  {vals.map((v, i) => (
                    <span key={i} className="share__cell"><em style={{ width: Math.min(100, v * 2.8) + "%", background: CATEGORY_COLOR[name] }} /><b>{v.toFixed(1)}</b></span>
                  ))}
                </button>
              ))}
              <div className="share__head"><span />{YEARS.map((y) => <span key={y}>{y}</span>)}</div>
            </div>
            <p className="note">The largest cause is different in 2022, 2023 and 2024, so the leading cause is not stable over the years.</p>
          </div>
        </div>

        <div className="card">
          <div className="card__head"><span>Forecast test: last twelve months</span>
            <div className="toggles">
              <label><input type="checkbox" checked={show.naive} onChange={(e) => setShow({ ...show, naive: e.target.checked })} /> Naive forecast</label>
              <label><input type="checkbox" checked={show.ARIMA} onChange={(e) => setShow({ ...show, ARIMA: e.target.checked })} /> ARIMA</label>
            </div></div>
          <LineChart labels={fc.map((r) => r.month.slice(0, 7))} series={fcSeries} yLabel="Forecast against actual" />
          <Legend items={fcSeries} />
          <p className="note">One month ahead forecasts. The forecast of the naive model is the value of the previous month.</p>
        </div>

        <div className="card">
          <div className="card__head"><span>Error of the four models (MAE)</span><small>Lower is better</small></div>
          <table className="plain">
            <thead><tr><th>Model</th><th>One month ahead</th><th>Three months ahead</th></tr></thead>
            <tbody>{MAE.map((r) => (
              <tr key={r[0]}><td>{r[0]}</td><td className={r[1] === best(1) ? "best" : ""}>{r[1]}</td><td className={r[2] === best(2) ? "best" : ""}>{r[2]}</td></tr>
            ))}</tbody>
          </table>
          <div className="banner banner--review"><b>Result:</b> no model was clearly better than the naive forecast, so the forecasts are not used as evidence of readiness.</div>
        </div>
      </main>
    </>
  );
}

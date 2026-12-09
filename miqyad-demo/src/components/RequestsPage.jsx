import { useEffect, useState } from "react";
import Hero from "./Hero.jsx";
import SubmissionView, { RESULT, STATUS } from "./SubmissionView.jsx";
import { useSubs, updateSub, nice } from "../lib/store.js";

// TGA reviewer view: requests (submitted reports), alerts first
export default function RequestsPage({ initial, setRole }) {
  const list = useSubs();
  const [sel, setSel] = useState(initial || null);
  const [filter, setFilter] = useState("all");
  const shown = list.filter((s) => filter === "all" || (filter === "alerts" && s.alerts.length > 0) || (filter === "open" && s.status !== "Reviewed"));
  const cur = list.find((s) => s.id === sel) || shown[0];
  useEffect(() => { if (cur && cur.unread) updateSub(cur.id, (x) => ({ ...x, unread: false })); }, [cur && cur.id]);

  return (
    <>
      <Hero eyebrow="TGA reviewer" title="Requests" lead="Reports submitted by the operators. A request with an alert shows the reasons first." />
      <main className="main">
        {list.length === 0 ? (
          <div className="card empty">
            <b>No requests yet</b>
            <span>In this demo, requests come from the Operator view. Switch to it, submit a report, then come back here.</span>
            <button className="btn btn--primary" onClick={() => setRole("operator")}>Go to the Operator view</button>
          </div>
        ) : (
          <>
            <div className="tabs mb">
              {[["all", "All"], ["alerts", "With alerts"], ["open", "Not reviewed"]].map(([k, t]) => (
                <button key={k} className={"tab" + (filter === k ? " is-on" : "")} onClick={() => setFilter(k)}>{t}</button>))}
            </div>
            <div className="op">
              <aside className="card op__list">
                {shown.length === 0 && <p className="muted pad">Nothing in this filter.</p>}
                {shown.map((s) => (
                  <button key={s.id} className={"op__item op__item--col" + (cur && cur.id === s.id ? " is-on" : "")} onClick={() => setSel(s.id)}>
                    <span className="op__name"><b>{s.unread && <i className="newdot" />}{s.id} · {nice(s.operator)}</b><small>{s.submittedAt}</small></span>
                    <span className="op__tags">
                      <span className={"badge " + RESULT[s.result][1]}>{RESULT[s.result][0]}</span>
                      <span className={"badge " + STATUS[s.status]}>{s.status}</span>
                    </span>
                  </button>))}
              </aside>
              {cur && <SubmissionView key={cur.id + cur.status + cur.log.length} sub={cur} role="tga" />}
            </div>
          </>
        )}
      </main>
    </>
  );
}

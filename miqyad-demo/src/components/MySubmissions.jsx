import { useEffect, useState } from "react";
import Hero from "./Hero.jsx";
import SubmissionView, { RESULT, STATUS } from "./SubmissionView.jsx";
import { useSubs, nice } from "../lib/store.js";

// Operator view: the reports this operator sent, and what the TGA answered
export default function MySubmissions({ me, go, initial }) {
  const all = useSubs();
  const list = all.filter((s) => s.operator === me);
  const [sel, setSel] = useState(initial || null);
  useEffect(() => { if (!sel && list[0]) setSel(list[0].id); }, [list.length]);
  const cur = list.find((s) => s.id === sel) || list[0];

  return (
    <>
      <Hero eyebrow="Operator portal" title="My submissions" lead="" />
      <main className="main">
        {list.length === 0 ? (
          <div className="card empty">
            <b>No submissions yet</b>
            <span>Submit a report and it will appear here with its status.</span>
            <button className="btn btn--primary" onClick={() => go("submit")}>Submit a report</button>
          </div>
        ) : (
          <div className="op">
            <aside className="card op__list">
              {list.map((s) => (
                <button key={s.id} className={"op__item op__item--col" + (cur && cur.id === s.id ? " is-on" : "")} onClick={() => setSel(s.id)}>
                  <span className="op__name"><b>{s.id}</b><small>{s.submittedAt}</small></span>
                  <span className={"badge " + STATUS[s.status]}>{s.status}</span>
                </button>))}
            </aside>
            {cur && <SubmissionView key={cur.id + cur.status + cur.log.length} sub={cur} role="operator" />}
          </div>
        )}
      </main>
    </>
  );
}

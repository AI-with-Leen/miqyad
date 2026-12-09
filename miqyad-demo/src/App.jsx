import { useState, useEffect } from "react";
import Sidebar, { NAVS } from "./components/Sidebar.jsx";
import Home from "./components/Home.jsx";
import ClassifyPage from "./components/ClassifyPage.jsx";
import TrendsPage from "./components/TrendsPage.jsx";
import AlertsPage from "./components/AlertsPage.jsx";
import EvaluationPage from "./components/EvaluationPage.jsx";
import OperatorsPage from "./components/OperatorsPage.jsx";
import ReviewPage from "./components/ReviewPage.jsx";
import SubmitPage from "./components/SubmitPage.jsx";
import MySubmissions from "./components/MySubmissions.jsx";
import RequestsPage from "./components/RequestsPage.jsx";
import OperatorHome from "./components/OperatorHome.jsx";
import { LETTERS } from "./lib/data.js";
import { useSubs, nice } from "./lib/store.js";
import RoadmapPage from "./components/RoadmapPage.jsx";
import AboutPage from "./components/AboutPage.jsx";
import TgaPage from "./components/TgaPage.jsx";
import Splash from "./components/Splash.jsx";
import { Icon } from "./components/Icons.jsx";

const flatOf = (role) => NAVS[role].flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })));
const OPERATORS = Object.keys(LETTERS);

export default function App() {
  const [role, setRoleState] = useState("tga");
  const [me, setMe] = useState("IMAGRY");
  const [tab, setTab] = useState("home");
  const [intro, setIntro] = useState(true);
  const [op, setOp] = useState(null);
  const [bell, setBell] = useState(false);
  const [dark, setDark] = useState(() => { try { return localStorage.getItem("miqyad_theme") === "dark"; } catch { return false; } });
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("miqyad_theme", dark ? "dark" : "light"); } catch { /* ignore */ }
  }, [dark]);
  const subs = useSubs();
  const unread = subs.filter((s) => s.unread).length;
  const go = (k, arg) => { setOp(arg || null); setTab(k); setBell(false); window.scrollTo({ top: 0 }); };
  const setRole = (r) => { setRoleState(r); setBell(false); setOp(null); setTab(r === "tga" ? "home" : "ohome"); window.scrollTo({ top: 0 }); };
  const cur = flatOf(role).find((i) => i.key === tab) || flatOf(role)[0];

  return (
    <>
    {intro && <Splash onDone={() => setIntro(false)} />}
    <div className="shell">
      <Sidebar active={tab} go={go} role={role} setRole={setRole} me={me} setMe={setMe} unread={unread} operators={OPERATORS} />
      <div className="content">
        <div className="bar">
          <div className="crumbs">{cur.key !== "home" && cur.key !== "ohome" && <><span>{cur.group}</span><i>/</i></>}<b>{cur.text}</b></div>
          <div className="bar__chips">
            {role === "tga" && (
              <div className="bellwrap">
                <button className={"bell" + (unread ? " has" : "")} onClick={() => setBell(!bell)} aria-label="Notifications">
                  <Icon name="bell" size={18} />{unread > 0 && <em>{unread}</em>}
                </button>
                {bell && (
                  <div className="pop">
                    <b>Notifications</b>
                    {subs.filter((x) => x.unread).length === 0 && <p className="muted">Nothing new.</p>}
                    {subs.filter((x) => x.unread).map((x) => (
                      <button key={x.id} onClick={() => go("requests", x.id)}>
                        <span><b>New request {x.id}</b> from {nice(x.operator)}</span>
                        <small>{x.alerts.length ? x.alerts.length + " alert" + (x.alerts.length > 1 ? "s" : "") + ": " + x.alerts[0] : "No alerts"}</small>
                      </button>))}
                  </div>
                )}
              </div>
            )}
            <button className="bell themebtn" onClick={() => setDark(!dark)} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Light mode" : "Dark mode"}>
              <Icon name={dark ? "sun" : "moon"} size={18} />
            </button>
            <span className="chip-s">{role === "operator" ? "Operator view · demo" : "TGA reviewer view · demo"}</span>
            <span className="chip-s chip-s--warn">Prototype</span>
          </div>
        </div>

        <div key={tab} className="page">
        {tab === "home" && <Home go={go} />}
        {tab === "ohome" && <OperatorHome me={me} go={go} />}
        {tab === "submit" && <SubmitPage key={me} me={me} go={go} />}
        {tab === "mine" && <MySubmissions me={me} go={go} initial={op} />}
        {tab === "requests" && <RequestsPage initial={op} setRole={setRole} />}
        {tab === "tga" && <TgaPage go={go} />}
        {tab === "operators" && <OperatorsPage initial={op} />}
        {tab === "review" && <ReviewPage />}
        {tab === "roadmap" && <RoadmapPage />}
        {tab === "classify" && <ClassifyPage />}
        {tab === "trends" && <TrendsPage />}
        {tab === "alerts" && <AlertsPage />}
        {tab === "evaluation" && <EvaluationPage go={go} />}
        {tab === "about" && <AboutPage go={go} />}
        </div>

        <footer className="foot2">Group 10 · University of Jeddah · CCAI 411 · December 2026</footer>
      </div>
    </div>
    </>
  );
}

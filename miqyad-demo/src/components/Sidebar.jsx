import { Icon } from "./Icons.jsx";
import { nice } from "../lib/store.js";
import { LETTERS } from "../lib/data.js";

export const NAVS = {
  tga: [
    { label: "Main", items: [
      { key: "home", text: "Dashboard", icon: "dashboard" },
      { key: "requests", text: "Requests", icon: "inbox", badge: true },
      { key: "tga", text: "Miqyad and TGA", icon: "briefcase" },
    ] },
    { label: "Stage 3 · Evaluation", items: [
      { key: "operators", text: "Operators", icon: "building" },
      { key: "alerts", text: "Alerts", icon: "bell" },
      { key: "evaluation", text: "Evaluation", icon: "check-circle" },
    ] },
    { label: "Stage 2 · Data tools", items: [
      { key: "review", text: "Label review", icon: "chat" },
      { key: "trends", text: "Trends", icon: "chart" },
    ] },
    { label: "Project", items: [
      { key: "roadmap", text: "Roadmap", icon: "trend-up" },
      { key: "about", text: "About", icon: "info" },
    ] },
  ],
  operator: [
    { label: "Main", items: [{ key: "ohome", text: "Overview", icon: "dashboard" }] },
    { label: "Reports", items: [
      { key: "submit", text: "Submit a report", icon: "upload" },
      { key: "mine", text: "My submissions", icon: "inbox" },
      { key: "classify", text: "Check a description", icon: "chat" },
    ] },
    { label: "Project", items: [{ key: "about", text: "About", icon: "info" }] },
  ],
};

export default function Sidebar({ active, go, role, setRole, me, setMe, unread, operators }) {
  return (
    <aside className="side">
      <button className="side__brand" onClick={() => go(role === "tga" ? "home" : "ohome")} aria-label="Overview">
        <img src="/miqyad-logo-light.svg" alt="Miqyad" />
        <span dir="rtl" lang="ar">من البيانات إلى القرار</span>
      </button>

      <div className="role">
        <div className="role__seg" role="tablist" aria-label="View as">
          <button className={role === "operator" ? "is-on" : ""} onClick={() => setRole("operator")}>Operator</button>
          <button className={role === "tga" ? "is-on" : ""} onClick={() => setRole("tga")}>TGA reviewer</button>
        </div>
        {role === "operator" && (
          <label className="role__who">Acting as
            <select value={me} onChange={(e) => setMe(e.target.value)}>
              {operators.map((o) => <option key={o} value={o}>{LETTERS[o] || "·"} · {nice(o)}</option>)}
            </select>
          </label>
        )}
      </div>

      <nav className="side__nav">
        {NAVS[role].map((g) => (
          <div key={g.label} className="side__group">
            <div className="side__label">{g.label}</div>
            {g.items.map((it) => (
              <button key={it.key} className={"side__item" + (active === it.key ? " is-on" : "")} onClick={() => go(it.key)}>
                <Icon name={it.icon} />
                <span>{it.text}</span>
                {it.badge && unread > 0 && <em className="side__badge">{unread}</em>}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="side__foot">
        <b>Prototype</b>
        <span>It gives evidence for a review. The decision belongs to the authority.</span>
      </div>
    </aside>
  );
}

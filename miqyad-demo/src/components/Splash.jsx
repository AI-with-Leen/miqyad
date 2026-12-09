import { useEffect, useState } from "react";

const MS = 6500;

// Opening animation. Version A (default): logo + car on the road, over the full picture.
// Version B (open the site with ?splash=b): small glass card over the picture.
export default function Splash({ onDone }) {
  const q = new URLSearchParams(window.location.search).get("splash");
  const variant = q === "a" || q === "b" ? q : "c";
  const [out, setOut] = useState(false);
  const finish = () => { setOut(true); setTimeout(onDone, 600); };
  useEffect(() => { const t = setTimeout(finish, MS); return () => clearTimeout(t); }, []);

  return (
    <div className={"splash splash--" + variant + (out ? " splash--out" : "")} onClick={finish} role="presentation">
      {variant === "a" ? (
        <div className="splash__center">
          <img className="splash__logo" src="/miqyad-logo-light.svg" alt="Miqyad" />
          <div className="splash__tag" dir="rtl" lang="ar">من البيانات إلى القرار</div>
          <div className="splash__road">
            <i className="splash__dash" />
            <svg className="splash__path" viewBox="0 0 400 40" preserveAspectRatio="none"><path pathLength="1" d="M0 20 C 120 20, 200 20, 260 20 S 360 6, 400 6" /></svg>
            <span className="splash__car"><b /></span>
            <span className="splash__box splash__box--1" /><span className="splash__box splash__box--2" />
          </div>
          <div className="splash__mono">LOADING DISENGAGEMENT DATA · 2021 TO 2024</div>
          <div className="splash__bar"><i /></div>
        </div>
      ) : variant === "c" ? (
        <div className="splash__panel splash__panel--card splash__panel--app">
          <img className="splash__logo" src="/miqyad-logo-light.svg" alt="Miqyad" />
          <div className="splash__tag" dir="rtl" lang="ar">من البيانات إلى القرار</div>
          <div className="splash__road">
            <i className="splash__dash" />
            <svg className="splash__path" viewBox="0 0 400 40" preserveAspectRatio="none"><path pathLength="1" d="M0 20 C 120 20, 200 20, 260 20 S 360 6, 400 6" /></svg>
            <span className="splash__car"><b /></span>
            <span className="splash__box splash__box--1" /><span className="splash__box splash__box--2" />
          </div>
          <div className="splash__mono">LOADING DATA</div>
          <div className="splash__bar"><i /></div>
        </div>
      ) : (
        <div className="splash__panel splash__panel--card">
          <img className="splash__logo" src="/miqyad-logo-light.svg" alt="Miqyad" />
          <div className="splash__body">
            <div className="splash__eyebrow">GRADUATION PROJECT DEMO</div>
            <div className="splash__tag" dir="rtl" lang="ar">من البيانات إلى القرار</div>
            <p className="splash__title">AI framework to analyze autonomous vehicle operational safety data</p>
            <div className="splash__mono">LOADING DISENGAGEMENT DATA · 2021 TO 2024</div>
            <div className="splash__bar"><i /><span className="splash__car2" /></div>
          </div>
          <div className="splash__who"><b>GROUP 10</b><span>University of Jeddah · CCAI 411 · 2026</span></div>
        </div>
      )}
      <button className="splash__skip">Skip</button>
    </div>
  );
}

import Hero from "./Hero.jsx";
import Framework from "./Framework.jsx";
import { TEAM } from "../lib/data.js";

export default function AboutPage({ go = () => {} }) {
  return (
    <>
      <Hero eyebrow="About" title="About Miqyad and the project"
        lead="Developing an AI framework to analyze autonomous vehicle operational safety data and evaluate performance." />
      <main className="main">
        <Framework go={go} />
        <div className="two">
          <div className="card">
            <div className="card__head"><span>The name and the logo</span></div>
            <p className="para">Miqyad (مقياد) is the name of the platform, and its motto is "from data to decision". The three parallel lines in the body of the word are the three stages of the evaluation journey. The first two letters are closed rings, because each stage keeps checking before it moves to the next one. The letter Dal is the only solid letter, and it stands for one clear decision. The final decision stays with the regulatory authority.</p>
            <img className="about__logo" src="/miqyad-logo.svg" alt="Miqyad logo" />
          </div>
          <div className="card">
            <div className="card__head"><span>The project</span></div>
            <dl className="info">
              <div><dt>University</dt><dd>University of Jeddah, Artificial Intelligence</dd></div>
              <div><dt>Course</dt><dd>CCAI 411, Group 10</dd></div>
              <div><dt>Supervisor</dt><dd>Dr. Eman Aldhahri</dd></div>
              <div><dt>Team</dt><dd>{TEAM.join(", ")}</dd></div>
              <div><dt>Date</dt><dd>December 2026</dd></div>
            </dl>
          </div>
        </div>

        <div className="two">
          <div className="card">
            <div className="card__head"><span>Data</span></div>
            <p className="para">California DMV disengagement reports from 2021 to 2024. The data has 19,227 records with a description. After removing the repeated records there are 12,726 records and 944 different descriptions. The 13 companies with at least 100 records are used for the alerts.</p>
          </div>
          <div className="card">
            <div className="card__head"><span>Method in short</span></div>
            <ul className="limits">
              <li>Each description is classified into one of eight categories with TF-IDF and Logistic Regression.</li>
              <li>The records are counted by month and by year, and four forecasting models are compared.</li>
              <li>Simple rules turn the records of each company into alerts with reasons.</li>
              <li>The authority reviews the alerts and takes the decision.</li>
            </ul>
          </div>
        </div>

        <div className="card">
          <div className="card__head"><span>Next development</span></div>
          <p className="para">The full similarity-based readiness assessment is planned. Each company will be described by a profile of indicators, compared with readiness criteria from peer-reviewed studies and the Saudi regulations, and the result will be a readiness score with a recommendation. It has not been started yet, and the alerts in this prototype are a simple first version of it.</p>
        </div>
      </main>
    </>
  );
}

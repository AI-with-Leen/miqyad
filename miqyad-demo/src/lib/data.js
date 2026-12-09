// Short meaning of each category (Garakani et al. taxonomy, as used in the project).
export const CATEGORY_INFO = {
  "Perception": "The system did not detect or understand something around the vehicle.",
  "Localization / Mapping": "The map or the position of the vehicle was wrong.",
  "Prediction": "The system predicted the behavior of another road user wrongly.",
  "Planning": "The system made a motion plan that was not safe or not suitable.",
  "Control": "The vehicle did not follow the plan well (steering, braking, lane position).",
  "Software / Hardware": "A fault in the software or in the hardware of the system.",
  "Other Road Users": "The behavior of other road users was the reason.",
  "Other / Unclear": "The description does not state a clear cause.",
};

// Examples: four are real descriptions from the DMV data, two are new sentences written for the demo.
export const EXAMPLES = [
  { tag: "From the data", text: "A discrepancy in the onboard map resulted in a motion plan requiring disengagement by the Safety Driver. The Safety Driver was able to safely take control of the vehicle." },
  { tag: "From the data", text: "The ADS initiated a disengagement due to a diagnosed hardware issue. The Safety Driver was able to safely take control of the vehicle." },
  { tag: "From the data", text: "The ADS incorrectly predicted the behavior of another road user, which resulted in a motion plan requiring disengagement by the Safety Driver." },
  { tag: "From the data", text: "The ADS incorrectly perceived an element in the surrounding environment, which resulted in a motion plan requiring disengagement by the Safety Driver." },
  { tag: "New sentence", text: "The vehicle did not detect a pedestrian crossing the road and the safety driver took over." },
  { tag: "New sentence", text: "A bird flew close to the front sensor and the system stopped the vehicle." },
];

// Colors used for the categories (taken from the Miqyad palette and its tints).
export const CATEGORY_COLOR = {
  "Perception": "#5F9B8C",
  "Planning": "#233C4B",
  "Prediction": "#FF7D2D",
  "Control": "#FAC846",
  "Localization / Mapping": "#A0C382",
  "Software / Hardware": "#6B8394",
  "Other Road Users": "#D9A27C",
  "Other / Unclear": "#B9AE9E",
};

// Facts from the project (Chapter 4), shown as small numbers at the top of the page.
export const FACTS = [
  { n: "12,726", l: "records after removing repeats" },
  { n: "944", l: "different descriptions" },
  { n: "8", l: "categories of causes" },
  { n: "80.2%", l: "accuracy over descriptions" },
];

export const STEPS = [
  { t: "Write", d: "A description of why the driving was handed to the human." },
  { t: "Classify", d: "TF-IDF with Logistic Regression finds the most likely cause." },
  { t: "Check", d: "Low confidence (below 0.5) is sent to a person for review." },
];

// ---- The four objectives of the project (Chapter 1) and where each one is shown ----
export const OBJECTIVES = [
  { n: 1, stage: "Stage 1", title: "NLP classification of disengagement causes", page: "classify", section: "Report: Section 4.2",
    status: { label: "Completed", cls: "ok" },
    result: "Eight categories. TF-IDF with Logistic Regression reached 80.2% accuracy over the descriptions and 0.76 macro F1. BERT with Logistic Regression reached 78.5%." },
  { n: 2, stage: "Stage 1", title: "Time-series analysis and forecasting", page: "trends", section: "Report: Section 4.3",
    status: { label: "Completed", cls: "ok" },
    result: "Records per month and per year, with the share of each cause. No forecasting model was clearly better than the naive forecast." },
  { n: 3, stage: "Stage 2", title: "Similarity-based readiness assessment", page: "alerts", section: "Report: Section 4.4",
    status: { label: "Alerts built, full score planned", cls: "warn" },
    result: "The first version gives alerts with reasons for 13 companies. The readiness score and the recommendation are planned for the next development." },
  { n: 4, stage: "Stage 2", title: "Evaluation of the readiness assessment", page: "evaluation", section: "Report: Sections 4.4 and 4.5",
    status: { label: "Done for the alerts", cls: "ok" },
    result: "Checked against DMV permits, for stability, and for interpretability. The limitations of using non-Saudi data are stated." },
];

export const LETTERS = {
  "APPLE": "A", "GHOST AUTONOMY": "B", "MOTIONAL AD": "C", "TOYOTA RESEARCH INSTITUTE": "D", "BOSCH": "E",
  "WAYMO": "F", "EASYMILE": "G", "QUALCOMM": "H", "IMAGRY": "I", "NURO": "J", "AIMOTIVE": "K", "VALEO": "L", "MERCEDES-BENZ": "M",
};

// Table 4.12 of the report: highest permit in the DMV list (November 2026)
export const PERMITS = {
  A: "No permit listed", B: "No permit listed", C: "No permit listed", D: "No permit listed", E: "No permit listed",
  F: "Driverless deployment", G: "No permit listed", H: "Testing with a safety driver", I: "Testing with a safety driver",
  J: "Driverless deployment", K: "Testing with a safety driver", L: "No permit listed", M: "Driverless deployment",
};

// Table 4.8 of the report: share of each category in each reporting year (%)
export const YEARS = ["2021", "2022", "2023", "2024"];
export const YEAR_RECORDS = [2142, 5132, 4216, 1236];
export const YEAR_SHARE = {
  "Planning": [23.5, 32.7, 14.4, 17.7],
  "Perception": [21.9, 21.7, 13.7, 12.7],
  "Other / Unclear": [22.5, 4.1, 5.4, 18.1],
  "Software / Hardware": [11.5, 9.3, 22.0, 23.1],
  "Prediction": [5.0, 15.6, 27.4, 11.8],
  "Localization / Mapping": [8.1, 12.5, 8.0, 1.1],
  "Control": [3.3, 2.8, 8.7, 14.7],
  "Other Road Users": [4.2, 1.3, 0.6, 0.7],
};

// Tests of the classifier (Section 4.2)
export const HIDDEN = [
  ["Planning", 290, 48.3, 22.9], ["Perception", 196, 48.5, 18.0], ["Other / Unclear", 102, 43.1, 18.9],
  ["Control", 101, 35.6, 14.2], ["Software / Hardware", 79, 59.5, 16.8], ["Other Road Users", 73, 31.5, 17.1],
  ["Prediction", 72, 25.0, 22.9], ["Localization / Mapping", 31, 61.3, 19.7],
];
export const THRESHOLDS = [["0.4", "10.8%", "85.5%"], ["0.5", "22.1%", "90.1%"], ["0.6", "31.7%", "93.6%"]];

export const MAE = [
  ["Naive forecast", 48.6, 90.3], ["Moving average (3 months)", 58.9, 123.5],
  ["Exponential smoothing (damped trend)", 48.8, 92.9], ["ARIMA (selected by AIC)", 49.2, 89.7],
];

export const LIMITS = [
  "The data is from California, not from Saudi Arabia.",
  "The labels were made with keyword rules and revised manually by the team. They were not reviewed by a second person.",
  "BERT was used as frozen embeddings with Logistic Regression, without fine tuning.",
  "The values used in the alert rules are examples set by the team. They are not TGA criteria.",
  "The comparison with the DMV permits is only descriptive, and permit decisions depend on more than the disengagement records.",
  "The DMV does not collect disengagement reports since April 2026, so newer data is not available.",
];

export const TEAM = ["Atheer Alharbi", "Baraah Khoja", "Leen Alyamani", "Manar Alotaibi", "Yara Almutairi"];

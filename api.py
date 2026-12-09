# api.py
# Small web API for the demo. The React app calls it.
# Run:  uvicorn api:app --port 8000      then open http://localhost:8000
# Needs the outputs of 01, 03, 04 and 05 (run them first).
#
# Endpoints
#   POST /predict    description text -> predicted cause, confidence, and a review flag
#   GET  /companies  readiness explanation for each company (example rules, not TGA criteria)
#   GET  /monthly    records per month, the 12-month forecast test, and the MAE table

import io, json, time
import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pathlib import Path
from fastapi.staticfiles import StaticFiles
from config import *

REVIEW_THRESHOLD = 0.5   # below this confidence, a person should review the description

app = FastAPI(title="AV Disengagement Demo")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://localhost:3000"],
                   allow_methods=["*"], allow_headers=["*"])

model = joblib.load(OUT / "model_tfidf.joblib")
REC = pd.read_csv(OUT / "records.csv", parse_dates=["date"])
LOG = OUT / "review_log.jsonl"

def _queue():
    """Unique descriptions the model is not sure about. The confidence comes from cross-validation,
    so the model has not seen the description it is scoring (same idea as Section 4.2)."""
    from sklearn.base import clone
    from sklearn.model_selection import StratifiedKFold, cross_val_predict
    g = REC.groupby("text").agg(records=("text", "size"), label=("team_label", "first"),
                                companies=("company", lambda x: ", ".join(x.value_counts().index[:3]))).reset_index()
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    y = g["label"]
    try:
        p = cross_val_predict(clone(model), g["text"], y, cv=cv, method="predict_proba")
        classes = sorted(y.unique())
    except ValueError:
        p = model.predict_proba(g["text"]); classes = list(model.classes_)
    import numpy as np
    g["confidence"] = p.max(axis=1)
    g["model_label"] = np.array(classes)[p.argmax(axis=1)]
    g = g[g["confidence"] < REVIEW_THRESHOLD].sort_values("records", ascending=False)
    return g
QUEUE = _queue()

class Description(BaseModel):
    text: str

@app.post("/predict")
def predict(item: Description):
    proba = model.predict_proba([item.text])[0]
    order = proba.argsort()[::-1]
    top = [{"category": model.classes_[i], "probability": round(float(proba[i]), 3)} for i in order[:3]]
    return {
        "category": top[0]["category"],
        "confidence": top[0]["probability"],
        "needs_review": top[0]["probability"] < REVIEW_THRESHOLD,
        "top3": top,
        "note": "The model agrees with the labels prepared by the team. Descriptions of a new company need review by people.",
    }

@app.get("/companies")
def companies():
    r = pd.read_csv(OUT / "table_readiness_report.csv")
    r = r[["company", "last_record", "recent_12m", "previous_12m", "top_cause", "top_cause_%", "status", "alerts"]]
    r["last_record"] = r["last_record"].astype(str).str[:10]
    r = r.round(1).astype(object).where(r.notna(), None)
    return {"note": "Example rules set by the project team. Not TGA criteria and not a judgment on any company.",
            "review_note": FLAG_NOTE,
            "companies": r.to_dict(orient="records")}

@app.get("/monthly")
def monthly():
    df = pd.read_csv(OUT / "records.csv", parse_dates=["date"])
    s = df.set_index("date").resample("MS").size().iloc[1:-1]
    fc = pd.read_csv(OUT / "table_forecast_vs_actual.csv")
    mae = pd.read_csv(OUT / "table_mae.csv").rename(columns={"Unnamed: 0": "model"})
    return {
        "months": [d.strftime("%Y-%m") for d in s.index],
        "records": [int(v) for v in s.values],
        "forecast_test": fc.round(1).to_dict(orient="records"),
        "mae": mae.to_dict(orient="records"),
    }

@app.get("/operator/{name}")
def operator(name: str):
    d = REC[REC["company"] == name.upper()]
    if d.empty:
        return {"error": "unknown operator"}
    m = d.set_index("date").resample("MS").size()
    m = m[(m.index >= "2021-01-01") & (m.index <= "2024-11-01")]
    end = d["date"].max()      # counted back from the operator's own last record, as in the alerts
    recent = d[d["date"] > end - pd.DateOffset(months=12)]
    share = (recent["team_label"].value_counts(normalize=True) * 100).round(1)
    row = pd.read_csv(OUT / "table_readiness_report.csv")
    row = row[row["company"] == name.upper()]
    alerts = [] if row.empty or pd.isna(row.iloc[0]["alerts"]) else str(row.iloc[0]["alerts"]).split(" | ")
    status = None if row.empty else row.iloc[0]["status"]
    ex = d.sort_values("date", ascending=False).head(8)
    indicators, recommendation = [], ""
    if not row.empty:
        r = row.iloc[0]
        latest = REC["date"].max()
        cannot = status == "CANNOT ASSESS"
        sk = "skipped" if cannot else None
        last = pd.to_datetime(r["last_record"])
        indicators = [
            {"name": "Records in the last 12 months", "value": f"{int(r['recent_12m'])}", "criterion": f"At least {MIN_RECENT}",
             "status": "ok" if r["recent_12m"] >= MIN_RECENT else "cannot"},
            {"name": "Change from the previous 12 months", "value": "no earlier records" if r["previous_12m"] == 0 else f"x{r['trend_ratio']:.2f}",
             "criterion": "Not more than the previous 12 months", "status": "cannot" if r["previous_12m"] == 0 else (sk or ("alert" if r["trend_ratio"] > 1 else "ok"))},
            {"name": "Records without a stated cause", "value": f"{r['unexplained_%']:.0f}%", "criterion": f"Below {MAX_UNEXPLAINED}%",
             "status": "cannot" if r["unexplained_%"] >= MAX_UNEXPLAINED else "ok"},
            {"name": "Share of the main cause", "value": f"{r['top_cause']} {r['top_cause_%']:.1f}%", "criterion": f"No system cause at {MAX_TOP_CAUSE}% or more",
             "status": sk or ("alert" if (r["top_cause_%"] >= MAX_TOP_CAUSE and r["top_cause"] in SYSTEM) else "ok")},
            {"name": "Date of the last record", "value": str(last.date()), "criterion": f"Within {LAST_RECORD_MAX_AGE_MONTHS} months of the newest record ({latest.date()})",
             "status": sk or ("alert" if last < latest - pd.DateOffset(months=LAST_RECORD_MAX_AGE_MONTHS) else "ok")},
        ]
        if status == "ALERTS RAISED":
            recommendation = f"The example rules raised {len(alerts)} alert(s). A closer review of the records of this operator is suggested before any decision."
        elif cannot:
            recommendation = "The example rules cannot be applied because the data is missing or unclear. The records need to be reviewed by a person."
        else:
            recommendation = "No rule applied. This does not mean that the operator is ready."
    return {
        "indicators": indicators, "recommendation": recommendation,
        "company": name.upper(), "records": int(len(d)), "recent_12m": int(len(recent)),
        "status": status, "alerts": alerts,
        "months": [x.strftime("%Y-%m") for x in m.index], "monthly": [int(v) for v in m.values],
        "causes": [{"category": k, "share": float(v)} for k, v in share.items()],
        "initiated_by": d["initiator"].fillna("unknown").value_counts().head(4).to_dict(),
        "examples": [{"date": str(r.date)[:10], "label": r.team_label, "text": r.text[:220]} for r in ex.itertuples()],
        "pending_review": int(QUEUE["companies"].str.contains(name.upper(), regex=False).sum()),
    }

@app.get("/review-queue")
def review_queue(limit: int = 60):
    q = QUEUE.head(limit)
    return {"total": int(len(QUEUE)), "threshold": REVIEW_THRESHOLD, "items": [
        {"text": r.text, "records": int(r.records), "companies": r.companies, "team_label": r.label,
         "model_label": r.model_label, "confidence": round(float(r.confidence), 2)} for r in q.itertuples()]}

class Decision(BaseModel):
    text: str
    decision: str          # "confirm" or "change"
    category: str = ""
    note: str = ""

@app.post("/review")
def review(d: Decision):
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(json.dumps({**d.model_dump(), "time": time.strftime("%Y-%m-%d %H:%M")}, ensure_ascii=False) + "\n")
    return {"saved": True}

@app.get("/review-log")
def review_log():
    if not LOG.exists():
        return {"items": []}
    return {"items": [json.loads(l) for l in LOG.read_text(encoding="utf-8").splitlines() if l.strip()]}

class Report(BaseModel):
    csv: str

@app.post("/upload")
def upload(r: Report):
    df = pd.read_csv(io.StringIO(r.csv))
    df.columns = [c.strip().lower() for c in df.columns]
    col = next((c for c in ["description", "text", "descriptions"] if c in df.columns), None)
    if col is None:
        return {"error": "The file needs a column named description."}
    df = df.dropna(subset=[col]).head(2000)
    p = model.predict_proba(df[col].astype(str))
    out = df.copy()
    out["category"] = model.classes_[p.argmax(axis=1)]
    out["confidence"] = p.max(axis=1).round(2)
    out["needs_review"] = out["confidence"] < REVIEW_THRESHOLD
    summary = out["category"].value_counts().to_dict()
    rows = out.head(300).rename(columns={col: "description"}).astype(object).where(out.notna(), None).to_dict(orient="records")
    return {"total": int(len(out)), "needs_review": int(out["needs_review"].sum()), "summary": summary,
            "columns": [c for c in out.columns if c not in ("category", "confidence", "needs_review")], "rows": rows}

# The web page (built from the miqyad-demo folder) is served from the same address.
# Open http://localhost:8000 after starting the server.
STATIC = Path(__file__).parent / "static"
if STATIC.exists():
    app.mount("/", StaticFiles(directory=STATIC, html=True), name="site")

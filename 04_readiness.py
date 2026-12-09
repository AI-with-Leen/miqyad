# 04_readiness.py
# Goal: for each company, list the alerts that the authority may want to review, each with its reason
#       (rule-based, no model). There is no score, no count and no ranking.
# The rules and thresholds are EXAMPLES set by the team (see config.py). They are not TGA criteria.
# It uses the provisional labels, not the predictions of the models.
# Input : outputs/records.csv (from 01_data.py)
# Output: outputs/table_indicators.csv, outputs/table_readiness_report.csv

import numpy as np
import pandas as pd
from config import *

df = pd.read_csv(OUT / "records.csv", parse_dates=["date"])
latest_date = df["date"].max()   # newest record in all the data

# ---------- 1. Indicators for each company ----------
# The last 12 months are counted back from the company's OWN last record.
rows = []
for company, g in df.groupby("company"):
    if len(g) < MIN_RECORDS:
        continue
    end = g["date"].max()
    recent = g[g["date"] > end - pd.DateOffset(months=12)]
    previous = g[(g["date"] <= end - pd.DateOffset(months=12)) &
                 (g["date"] > end - pd.DateOffset(months=24))]
    counts = recent["team_label"].value_counts()
    rows.append({
        "company": company, "last_record": end,
        "recent_12m": len(recent), "previous_12m": len(previous),
        "trend_ratio": len(recent) / len(previous) if len(previous) > 0 else np.nan,
        "system_%": recent["team_label"].isin(SYSTEM).mean() * 100,
        "unexplained_%": (recent["team_label"] == "Other / Unclear").mean() * 100,
        "top_cause": counts.index[0], "top_cause_%": counts.iloc[0] / len(recent) * 100,
    })
indicators = pd.DataFrame(rows).sort_values("recent_12m", ascending=False)

# ---------- 2. Rules ----------
# Each rule that applies adds one plain sentence to the list "alerts".
# There is no score and no count: the list is for people to read, and the authority decides.
def explain(r):
    cannot, alerts = [], []
    # Cannot assess: not enough information to apply the rules
    if r["recent_12m"] < MIN_RECENT:
        cannot.append(f"only {r['recent_12m']} reports in the last 12 months (at least {MIN_RECENT} are needed)")
    if r["previous_12m"] == 0:
        cannot.append("there are no reports in the 12 months before that, so no comparison is possible")
    if r["unexplained_%"] >= MAX_UNEXPLAINED:
        cannot.append(f"{r['unexplained_%']:.0f}% of the reports do not state a cause")
    if cannot:
        return "CANNOT ASSESS", "; ".join(cannot)
    # Alerts
    if r["trend_ratio"] > 1:
        alerts.append(f"Reported disengagements increased: {r['previous_12m']} in the previous 12 months, "
                      f"{r['recent_12m']} in the last 12 months (x{r['trend_ratio']:.2f})")
    if r["top_cause_%"] >= MAX_TOP_CAUSE and r["top_cause"] in SYSTEM:
        alerts.append(f"One cause makes up most of the reports: {r['top_cause']} "
                      f"({r['top_cause_%']:.1f}% of the last 12 months)")
    if r["last_record"] < latest_date - pd.DateOffset(months=LAST_RECORD_MAX_AGE_MONTHS):
        alerts.append(f"The last report is old: no reports after {r['last_record'].date()}")
    if not alerts:
        return "NO ALERTS RAISED", "no rule applied (this does not mean the company is ready)"
    return "ALERTS RAISED", " | ".join(alerts)

report = indicators.copy()
report[["status", "alerts"]] = report.apply(lambda r: pd.Series(explain(r)), axis=1)
report["note"] = FLAG_NOTE

print(FLAG_NOTE, "\n")
for _, r in report.iterrows():
    print(f"{r['company']}  [{r['status']}]")
    for p in r["alerts"].split(" | " if r["status"] == "ALERTS RAISED" else "; "):
        print("   -", p)
print("\n", report["status"].value_counts().to_string())

# ---------- 3. Save ----------
indicators.to_csv(OUT / "table_indicators.csv", index=False)
report.to_csv(OUT / "table_readiness_report.csv", index=False)
print("Saved tables in outputs/")

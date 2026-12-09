# 03_timeseries.py
# Goal: count records per month and compare 4 forecasting models.
#   naive (last value), moving average of 3 months, ETS with damped trend,
#   ARIMA (best of four orders by AIC).
# Method: rolling test. For each of the last 12 months, fit on the earlier months only,
#         forecast 1 month and 3 months ahead, and measure the mean absolute error (MAE).
# Input : outputs/records.csv (from 01_data.py)
# Output: outputs/table_mae.csv, table_forecast_vs_actual.csv, table_company_activity.csv,
#         outputs/fig_monthly_records.png, outputs/fig_forecast_vs_actual.png

import warnings
warnings.filterwarnings("ignore")
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from statsmodels.tsa.arima.model import ARIMA
from statsmodels.tsa.holtwinters import ExponentialSmoothing
from config import *

warnings.simplefilter("ignore")   # hide ARIMA fitting warnings after all imports

df = pd.read_csv(OUT / "records.csv", parse_dates=["date"])

# ---------- 1. Monthly series ----------
monthly_all = df.set_index("date").resample("MS").size()
series = monthly_all.iloc[1:-1]          # remove the first and last month (1 record each, incomplete)
print("Months:", len(series), "| from", series.index.min().date(), "to", series.index.max().date())
print("Total records:", series.sum(), "| mean per month:", round(series.mean(), 1))
print("Highest:", series.max(), "in", series.idxmax().strftime("%Y-%m"), "| lowest:", series.min(), "in", series.idxmin().strftime("%Y-%m"))

# ---------- 2. The four models ----------
def naive(train, h):
    return np.repeat(train.iloc[-1], h)

def moving_avg_3(train, h):
    return np.repeat(train.iloc[-3:].mean(), h)

def ets_damped(train, h):
    try:
        fit = ExponentialSmoothing(train.values.astype(float), trend="add", damped_trend=True,
                                   initialization_method="estimated").fit()
        return np.asarray(fit.forecast(h))
    except Exception:
        return naive(train, h)

def arima_best(train, h):
    best = None
    for order in [(1, 1, 1), (0, 1, 1), (1, 1, 0), (2, 1, 1)]:
        try:
            fit = ARIMA(train.values.astype(float), order=order).fit()
            if best is None or fit.aic < best.aic:
                best = fit
        except Exception:
            pass
    return np.asarray(best.forecast(h)) if best is not None else naive(train, h)

models = {"naive": naive, "moving_avg_3": moving_avg_3,
          "ETS_damped": ets_damped, "ARIMA_best_AIC": arima_best}

# ---------- 3. Rolling evaluation ----------
def evaluate(series, models, h, n_test=N_TEST):
    errors = {name: [] for name in models}
    for i in range(len(series) - n_test - h + 1, len(series) - h + 1):
        train = series.iloc[:i]                  # only earlier months
        actual = series.iloc[i + h - 1]
        for name, model in models.items():
            errors[name].append(abs(actual - model(train, h)[-1]))
    return pd.Series({name: np.mean(e) for name, e in errors.items()})

results = {}
for h in HORIZONS:
    results[h] = evaluate(series, models, h)
    print(f"\nHorizon {h} month(s) - MAE:")
    print(results[h].round(1).to_string())
print("\nAverage monthly records in the test period:", round(series.iloc[-N_TEST:].mean(), 1))

# ---------- 4. One-month forecasts for the figure ----------
rows = []
for i in range(len(series) - N_TEST, len(series)):
    train = series.iloc[:i]
    rows.append((series.index[i], series.iloc[i], naive(train, 1)[-1], arima_best(train, 1)[-1]))
fc = pd.DataFrame(rows, columns=["month", "actual", "naive", "ARIMA"]).set_index("month")

# ---------- 5. Company activity (who is still reporting) ----------
by_company = df.groupby("company").agg(
    records=("text", "size"), first_month=("date", "min"), last_month=("date", "max"),
    months_active=("date", lambda s: s.dt.to_period("M").nunique()),
).sort_values("records", ascending=False)
last12 = df[df["date"] >= "2023-12-01"].groupby("company").size().rename("last12m")
tbl = by_company.join(last12)
tbl["last12m"] = tbl["last12m"].fillna(0).astype(int)
tbl["still_reporting"] = tbl["last_month"] >= "2024-09-01"
print("\nCompanies with a record on or after Sep 2024:", tbl["still_reporting"].sum(), "of", len(tbl))

# ---------- 6. Save ----------
pd.DataFrame({"MAE_1_month": results[1], "MAE_3_months": results[3]}).round(1).to_csv(OUT / "table_mae.csv")
fc.round(1).to_csv(OUT / "table_forecast_vs_actual.csv")
tbl.to_csv(OUT / "table_company_activity.csv")

plt.figure(figsize=(10, 4))
plt.plot(series.index, series.values, marker="o")
plt.title("Disengagement records per month (Dec 2020 to Nov 2024)")
plt.xlabel("Month"); plt.ylabel("Number of records"); plt.grid(alpha=0.3)
plt.savefig(OUT / "fig_monthly_records.png", dpi=200, bbox_inches="tight")
plt.close()

plt.figure(figsize=(10, 4))
plt.plot(fc.index, fc["actual"], marker="o", label="Actual")
plt.plot(fc.index, fc["naive"], marker="x", linestyle="--", label="Naive forecast")
plt.plot(fc.index, fc["ARIMA"], marker="s", linestyle=":", label="ARIMA forecast")
plt.title("One-month-ahead forecasts vs actual (last 12 months)")
plt.xlabel("Month"); plt.ylabel("Number of records"); plt.legend(); plt.grid(alpha=0.3)
plt.savefig(OUT / "fig_forecast_vs_actual.png", dpi=200, bbox_inches="tight")
plt.close()
print("Saved tables and figures in outputs/")

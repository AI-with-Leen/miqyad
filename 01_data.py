# 01_data.py
# Goal: load the raw file, clean it, unify company names, remove repeated records,
#       and attach the provisional cause labels.
# Input : DATA_FILE and LABELS_FILE (see config.py)
# Output: outputs/records.csv       one row per record (after removing repeats), with company and label
#         outputs/descriptions.csv  one row per unique description, with its label and number of records

import re
import pandas as pd
from config import *

# ---------- 1. Load and rename the columns we need ----------
df = pd.read_csv(DATA_FILE, low_memory=False)
print("Rows in the file:", df.shape[0])

df = df.rename(columns={
    "SOURCE_FILE_YEAR": "report_year",
    "MANUFACTURER_NORMALIZED": "manufacturer",
    "PERMIT_NUMBER_NORMALIZED": "permit",
    "DATE_NORMALIZED": "date",
    "DISENGAGEMENT_INITIATED_BY_NORMALIZED": "initiated_by",
    "DISENGAGEMENT_LOCATION_NORMALIZED": "location",
    "DESCRIPTION OF FACTS CAUSING DISENGAGEMENT": "text",
})
df["vin"] = df["VIN NUMBER"]
df = df[["report_year", "manufacturer", "permit", "date", "initiated_by", "location", "text", "vin"]].copy()
df["date"] = pd.to_datetime(df["date"], format="mixed")

# ---------- 2. Clean the description text ----------
df["text"] = (df["text"].astype(str)
              .str.replace("\xa0", " ", regex=False)
              .str.replace(r"\s+", " ", regex=True)
              .str.strip())

# ---------- 3. Unify company names ----------
def clean_name(s):
    s = s.upper()
    s = re.sub(r"[.,]", " ", s)
    s = re.sub(r"\b(INC|LLC|CORP|CORPORATION|LTD|CO|TECHNOLOGIES|USA|AI)\b", " ", s)
    return re.sub(r"\s+", " ", s).strip()

# Names that are the same company but written very differently
manual_fix = {
    "APOLLO AUTONOMOUS DRIVING": "APOLLO",
    "NISSAN NORTH AMERICA DBA ALLIANCE INNOVATION LAB": "NISSAN NORTH AMERICA",
    "NISSAN NORTH AMERICA DBA NATC-SV": "NISSAN NORTH AMERICA",
    "MERCEDES-BENZ RESEARCH & DEVELOPMENT NORTH AMERICA": "MERCEDES-BENZ",
    "VALEO NORTH AMERICA": "VALEO",
}
df["company"] = df["manufacturer"].map(clean_name).replace(manual_fix)
print("Manufacturer spellings:", df["manufacturer"].nunique(), "-> companies:", df["company"].nunique())

# ---------- 4. Remove repeated records ----------
# ASSUMPTION: records with the same VIN, date and description are counted once.
# The file has no time of the event, so some of them may be separate events.
df_unique = df.drop_duplicates(subset=["vin", "date", "text"]).reset_index(drop=True)
print("Records after removing repeats:", len(df_unique), "| removed:", len(df) - len(df_unique))
print("Unique descriptions:", df_unique["text"].nunique())

# ---------- 5. Who started the disengagement ----------
def initiator_group(s):
    s = str(s).lower()
    if "av system" in s and "driver" in s:
        return "Both"
    if s in ("av system", "av system - emergency stop", "software", "ads"):
        return "AV system"
    return "Human driver"

df_unique["initiator"] = df_unique["initiated_by"].map(initiator_group)
print((df_unique["initiator"].value_counts(normalize=True) * 100).round(1).to_string())

# ---------- 6. Attach the provisional labels ----------
# NOTE: the column is called team_label in the Excel file, but these are provisional labels
labels = pd.read_excel(LABELS_FILE, sheet_name=LABELS_SHEET)[["text", "team_label", "confidence"]]
df_labeled = df_unique.merge(labels, on="text", how="left")
print("Rows:", len(df_labeled), "| missing labels:", df_labeled["team_label"].isna().sum())

# ---------- 7. One row per unique description ----------
data = (df_labeled.groupby("text")
        .agg(n_records=("text", "size"), label=("team_label", "first"))
        .reset_index())
print("Unique descriptions:", len(data))

# ---------- 8. Save ----------
df_labeled.to_csv(OUT / "records.csv", index=False)
data.to_csv(OUT / "descriptions.csv", index=False)
print("Saved: outputs/records.csv and outputs/descriptions.csv")

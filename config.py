# config.py
# Shared settings for all files. Change a setting here, not inside the other files.

from pathlib import Path

# ---- Input files (put them in the same folder as the code files) ----
DATA_FILE = "AV_Disengagements_2021_2024_normalized_working_copy.csv"
LABELS_FILE = "Labels_Review_Team_labeled.xlsx"   # labels of the 944 descriptions prepared by the team
LABELS_SHEET = "All_944_with_draft"

# ---- Output folder (every file saves its results here) ----
OUT = Path("outputs")
OUT.mkdir(exist_ok=True)

# ---- General ----
SEED = 42                      # fixed seed, so every run gives the same numbers

# ---- Categories ----
# The six categories that are causes inside the vehicle system
SYSTEM = ["Perception", "Prediction", "Planning", "Control",
          "Localization / Mapping", "Software / Hardware"]

# ---- NLP settings ----
N_FOLDS = 5
C_VALUE = 10                   # strength setting of Logistic Regression
THRESHOLDS = (0.4, 0.5, 0.6)   # confidence thresholds for sending a description to review
BERT_NAME = "bert-base-uncased"

# ---- Time series settings ----
N_TEST = 12                    # number of test months (rolling)
HORIZONS = (1, 3)              # forecast 1 month and 3 months ahead

# ---- Readiness rules (examples set by the team, NOT TGA criteria) ----
MIN_RECORDS = 100              # only companies with at least this many records
MIN_RECENT = 30                # fewer records in the last 12 months: cannot assess
MAX_UNEXPLAINED = 50           # percent Other / Unclear: cannot assess
MAX_TOP_CAUSE = 50             # percent: one dominant system cause is a concern
LAST_RECORD_MAX_AGE_MONTHS = 6   # last record older than this, compared with the newest record in all the data, is an alert

FLAG_NOTE = "These alerts are for review only. The decision belongs to the authority."

# 05_train_save.py
# Goal: train the TF-IDF + Logistic Regression model on all 944 descriptions and save it,
#       so the demo (api.py) can load it without training again.
# Input : outputs/descriptions.csv (from 01_data.py)
# Output: outputs/model_tfidf.joblib
# Note: this model is for the demo only. The accuracy numbers in the report come from 02_nlp.py.

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from config import *

data = pd.read_csv(OUT / "descriptions.csv")
model = make_pipeline(
    TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1),
    LogisticRegression(C=C_VALUE, max_iter=2000),
)
model.fit(data["text"], data["label"])
joblib.dump(model, OUT / "model_tfidf.joblib")
print("Saved outputs/model_tfidf.joblib | classes:", list(model.classes_))

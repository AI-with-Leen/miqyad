# 02_nlp.py
# Goal: classify the cause of each description with two models and test them.
#   Model 1: TF-IDF + Logistic Regression
#   Model 2: BERT embeddings (frozen, not trained further) + Logistic Regression
#   Tests : 5-fold test, test over time, one company left out, one category hidden
# Input : outputs/records.csv, outputs/descriptions.csv (from 01_data.py)
# Output: outputs/table_per_category_tfidf.csv, outputs/table_confusion_tfidf.csv,
#         outputs/table_leave_one_company_out.csv, outputs/table_hidden_category.csv,
#         outputs/fig_leave_one_company_out.png, outputs/bert_embeddings.npy (cache)

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split
from sklearn.metrics import accuracy_score, f1_score, precision_recall_fscore_support, confusion_matrix
from config import *

df_labeled = pd.read_csv(OUT / "records.csv", parse_dates=["date"])
data = pd.read_csv(OUT / "descriptions.csv")
X, y, w = data["text"], data["label"].values, data["n_records"].values
print("Unique descriptions:", len(data))
print("Majority-class baseline:", round(pd.Series(y).value_counts(normalize=True).iloc[0] * 100, 1), "%")

def report(name, y_true, pred, conf, weights):
    print(f"\n{name}")
    print("Accuracy (unique descriptions):", round(accuracy_score(y_true, pred) * 100, 1), "%")
    print("Macro F1:", round(f1_score(y_true, pred, average="macro"), 2))
    print("Weighted accuracy (by records):", round(accuracy_score(y_true, pred, sample_weight=weights) * 100, 1), "%")
    for t in THRESHOLDS:
        keep = conf >= t
        print(f"Threshold {t}: sent to review {round((~keep).mean() * 100, 1)}%, "
              f"accuracy on the rest {round(accuracy_score(y_true[keep], pred[keep]) * 100, 1)}%")

cv = StratifiedKFold(n_splits=N_FOLDS, shuffle=True, random_state=SEED)

# ============ Model 1: TF-IDF + Logistic Regression (5-fold) ============
pipe = make_pipeline(
    TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1),
    LogisticRegression(C=C_VALUE, max_iter=2000),
)
proba = cross_val_predict(pipe, X, y, cv=cv, method="predict_proba")
classes = np.array(sorted(set(y)))
report("TF-IDF + Logistic Regression", y, classes[proba.argmax(axis=1)], proba.max(axis=1), w)

# ---- Results for each category (precision, recall, F1) and the confusion matrix ----
pred_tfidf = classes[proba.argmax(axis=1)]
per_cat = pd.DataFrame(precision_recall_fscore_support(y, pred_tfidf, labels=classes, zero_division=0),
                       index=["precision", "recall", "f1", "descriptions"], columns=classes).T
per_cat[["precision", "recall", "f1"]] = per_cat[["precision", "recall", "f1"]].round(2)
per_cat["descriptions"] = per_cat["descriptions"].astype(int)
print("\nResults for each category (TF-IDF):\n", per_cat.to_string())
confusion = pd.DataFrame(confusion_matrix(y, pred_tfidf, labels=classes), index=classes, columns=classes)
print("\nConfusion matrix (rows = labeled category, columns = predicted category):\n", confusion.to_string())
per_cat.to_csv(OUT / "table_per_category_tfidf.csv")
confusion.to_csv(OUT / "table_confusion_tfidf.csv")

# ============ Model 2: BERT embeddings + Logistic Regression (5-fold) ============
emb_file = OUT / "bert_embeddings.npy"
E = None
if emb_file.exists():
    E = np.load(emb_file)                       # saved before, so the numbers do not change
    print("\nLoaded saved BERT embeddings:", E.shape)
else:
    try:
        import torch
        from transformers import AutoTokenizer, AutoModel
        device = "cuda" if torch.cuda.is_available() else "cpu"
        tokenizer = AutoTokenizer.from_pretrained(BERT_NAME)
        bert = AutoModel.from_pretrained(BERT_NAME).to(device).eval()
        texts, parts = data["text"].tolist(), []
        with torch.no_grad():
            for i in range(0, len(texts), 32):
                batch = tokenizer(texts[i:i + 32], padding=True, truncation=True,
                                  max_length=128, return_tensors="pt").to(device)
                out = bert(**batch).last_hidden_state
                mask = batch["attention_mask"].unsqueeze(-1)
                parts.append(((out * mask).sum(dim=1) / mask.sum(dim=1)).cpu().numpy())  # average of real tokens
        E = np.vstack(parts)
        np.save(emb_file, E)
        print("\nBERT embeddings computed and saved:", E.shape)
    except ImportError:
        print("\ntorch / transformers not installed: BERT parts are skipped.")

if E is not None:
    clf = LogisticRegression(C=C_VALUE, max_iter=3000)
    proba_b = cross_val_predict(clf, E, y, cv=cv, method="predict_proba")
    report("BERT embeddings + Logistic Regression", y, np.unique(y)[proba_b.argmax(axis=1)], proba_b.max(axis=1), w)

# ============ Test over time: train before 2024, test on 2024 ============
lab = data.set_index("text")["label"]
idx = {t: i for i, t in enumerate(data["text"])}
train = df_labeled[df_labeled["date"] < "2024-01-01"]
test = df_labeled[df_labeled["date"] >= "2024-01-01"]
train_texts = train["text"].unique()
y_tr, y_te = lab[train_texts].values, lab[test["text"]].values
seen = test["text"].isin(train_texts).values
print("\n--- Test over time ---")
print("Train descriptions:", len(train_texts), "| test records (2024):", len(test),
      "| seen in training:", round(seen.mean() * 100, 1), "%")

vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
m1 = LogisticRegression(C=C_VALUE, max_iter=2000).fit(vec.fit_transform(train_texts), y_tr)
preds = [("TF-IDF", m1.predict(vec.transform(test["text"])))]
if E is not None:
    m2 = LogisticRegression(C=C_VALUE, max_iter=3000).fit(E[[idx[t] for t in train_texts]], y_tr)
    preds.append(("BERT", m2.predict(E[[idx[t] for t in test["text"]]])))
for name, p in preds:
    print(f"\n{name}: accuracy on 2024 records", round(accuracy_score(y_te, p) * 100, 1), "%,",
          "macro F1", round(f1_score(y_te, p, average="macro"), 2))
    if (~seen).sum() > 0:
        print("  on texts NOT seen in training:", round(accuracy_score(y_te[~seen], p[~seen]) * 100, 1),
              "%", f"({(~seen).sum()} records)")

# ============ Test with one company left out (TF-IDF) ============
print("\n--- One company left out ---")
comp_texts = df_labeled.groupby("company")["text"].apply(set)
rows = []
for c, ts in comp_texts.items():
    if len(ts) < 5:
        continue
    te_mask = data["text"].isin(ts).values
    vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
    m = LogisticRegression(C=C_VALUE, max_iter=2000).fit(
        vec.fit_transform(data.loc[~te_mask, "text"]), data.loc[~te_mask, "label"])
    te = data.loc[te_mask, ["text", "label"]].copy()
    te["ok"] = m.predict(vec.transform(te["text"])) == te["label"]
    te["n"] = te["text"].map(df_labeled[df_labeled["company"] == c]["text"].value_counts())
    rows.append({"company": c, "unique_texts": len(te), "records": int(te["n"].sum()),
                 "acc_texts_%": round(te["ok"].mean() * 100, 1),
                 "acc_records_%": round((te["ok"] * te["n"]).sum() / te["n"].sum() * 100, 1)})
loco = pd.DataFrame(rows).sort_values("records", ascending=False)
print(loco.to_string(index=False))
print("Mean accuracy (texts):", round(loco["acc_texts_%"].mean(), 1), "%")
print("Weighted accuracy (records):",
      round((loco["acc_records_%"] * loco["records"]).sum() / loco["records"].sum(), 1), "%")

# ============ Test with one category hidden (TF-IDF) ============
print("\n--- One category hidden (threshold 0.5) ---")
THRESH = 0.5
rows = []
counts = data["label"].value_counts()
for cat in counts[counts >= 15].index:
    known, hidden = data[data["label"] != cat], data[data["label"] == cat]
    tr, te_known = train_test_split(known, test_size=0.2, random_state=SEED)
    vec = TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True)
    m = LogisticRegression(C=C_VALUE, max_iter=2000).fit(vec.fit_transform(tr["text"]), tr["label"])
    conf_hidden = m.predict_proba(vec.transform(hidden["text"])).max(axis=1)
    conf_known = m.predict_proba(vec.transform(te_known["text"])).max(axis=1)
    rows.append({"hidden_category": cat, "n_texts": len(hidden),
                 "flagged_hidden_%": round((conf_hidden < THRESH).mean() * 100, 1),
                 "false_alarm_known_%": round((conf_known < THRESH).mean() * 100, 1)})
hidden_df = pd.DataFrame(rows)
print(hidden_df.to_string(index=False))

# ============ Extra test: higher weight to the small categories ============
# Same data, same 5 folds, same model. Only class_weight="balanced" is changed.
# It is an indication only: it uses the same descriptions as the main evaluation.
rows_cw = []
for name, cw in [("Normal weights", None), ("Higher weight to small categories", "balanced")]:
    pipe_cw = make_pipeline(
        TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1),
        LogisticRegression(C=C_VALUE, max_iter=2000, class_weight=cw),
    )
    pred_cw = cross_val_predict(pipe_cw, X, y, cv=cv)
    _, rec_cw, _, _ = precision_recall_fscore_support(y, pred_cw, labels=classes, zero_division=0)
    rec_cw = dict(zip(classes, rec_cw))
    rows_cw.append({"setting": name,
                    "accuracy_descriptions_%": round(accuracy_score(y, pred_cw) * 100, 1),
                    "macro_F1": round(f1_score(y, pred_cw, average="macro"), 2),
                    "accuracy_records_%": round(accuracy_score(y, pred_cw, sample_weight=w) * 100, 1),
                    "recall_Localization_Mapping": round(rec_cw["Localization / Mapping"], 2),
                    "recall_Planning": round(rec_cw["Planning"], 2)})
class_weight_df = pd.DataFrame(rows_cw)
print("\nExtra test: higher weight to the small categories")
print(class_weight_df.to_string(index=False))

# ============ Save ============
class_weight_df.to_csv(OUT / "table_class_weight.csv", index=False)
hidden_df.to_csv(OUT / "table_hidden_category.csv", index=False)
loco.to_csv(OUT / "table_leave_one_company_out.csv", index=False)
top = loco.sort_values("records", ascending=True)
plt.figure(figsize=(8, 7))
plt.barh(top["company"], top["acc_records_%"])
plt.xlabel("Accuracy on records (%)")
plt.title("Leave-one-company-out accuracy (TF-IDF + Logistic Regression)")
plt.tight_layout()
plt.savefig(OUT / "fig_leave_one_company_out.png", dpi=200)
print("\nSaved tables and figure in outputs/")

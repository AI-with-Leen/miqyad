Files (run in this order; each one reads what the previous one saved in outputs/)

config.py         settings used by all files (file names, seed, thresholds, readiness rules)
01_data.py        load, clean, unify company names, remove repeats, attach labels
02_nlp.py         TF-IDF and BERT classifiers + 4 tests (5-fold, over time, company left out, category hidden) + class weight test
03_timeseries.py  monthly counts + 4 forecasting models + rolling test
04_readiness.py   rule-based explanation for each company (examples, not TGA criteria)

Put the CSV and the Excel labels file in the same folder as the code.
In Colab:
  !pip install -q transformers openpyxl statsmodels
  %run 01_data.py
  %run 02_nlp.py
  %run 03_timeseries.py
  %run 04_readiness.py

Demo backend (for the React app)
05_train_save.py  trains TF-IDF + Logistic Regression on all 944 descriptions and saves it
api.py            web API: POST /predict, GET /companies, GET /monthly
Run:  python 05_train_save.py   then   uvicorn api:app --reload --port 8000
Test: open http://localhost:8000/docs in the browser

DEMO PAGE (Miqyad)
1. Run 01, 03, 04 and 05 first (they make the files in outputs/).
2. pip install -r requirements.txt
3. uvicorn api:app --port 8000
4. Open http://localhost:8000
The page is in the folder static/. Its source code is in miqyad-demo/ (React). To change the page:
   cd miqyad-demo ; npm install ; npm run build ; then copy the folder dist into av_code/static

Demo pages (api.py + the web page)
  Dashboard, Operators, Review queue, New report, Classify, Trends, Alerts, Evaluation, Roadmap, About.
  Review decisions and notes are saved in outputs/review_log.jsonl (delete the file to start clean).
  The review queue uses cross-validated confidence, so the model has not seen the description it scores.

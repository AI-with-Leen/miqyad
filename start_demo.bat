@echo off
REM Double click this file. It prepares everything and opens the demo.
python 01_data.py
python 03_timeseries.py
python 04_readiness.py
python 05_train_save.py
start http://localhost:8000
python -m uvicorn api:app --port 8000

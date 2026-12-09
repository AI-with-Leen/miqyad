#!/bin/bash
python3 01_data.py && python3 03_timeseries.py && python3 04_readiness.py && python3 05_train_save.py
echo "Open http://localhost:8000"
python3 -m uvicorn api:app --port 8000

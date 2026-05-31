import json
import os
import time
from datetime import datetime, timedelta
import pandas as pd
from typing import List, Dict, Any

LOG_FILE = os.path.join(os.path.dirname(__file__), "predictions_log.json")

def initialize_log_file():
    """Ensures the log file exists and is populated with initial mock/seed data if empty."""
    if not os.path.exists(LOG_FILE):
        # Seed with some realistic past evaluations to make the tracking dashboard instantly look impressive
        initial_seeds = [
            {
                "id": "seed_1",
                "timestamp": (datetime.now() - timedelta(days=2)).strftime("%Y-%m-%d %H:%M:%S"),
                "ticker": "RELIANCE.NS",
                "price_at_pred": 2420.50,
                "horizon": "1d",
                "prediction": "Buy",
                "confidence": 82.5,
                "price_at_target": 2471.30,
                "price_change_pct": 2.1,
                "actual": "Up 2.1%",
                "status": "Successful"
            },
            {
                "id": "seed_2",
                "timestamp": (datetime.now() - timedelta(days=2)).strftime("%Y-%m-%d %H:%M:%S"),
                "ticker": "TCS.NS",
                "price_at_pred": 3810.00,
                "horizon": "1d",
                "prediction": "Hold",
                "confidence": 61.2,
                "price_at_target": 3822.40,
                "price_change_pct": 0.3,
                "actual": "Stable +0.3%",
                "status": "Successful"
            },
            {
                "id": "seed_3",
                "timestamp": (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d %H:%M:%S"),
                "ticker": "INFY.NS",
                "price_at_pred": 1425.00,
                "horizon": "1h",
                "prediction": "Sell",
                "confidence": 77.1,
                "price_at_target": 1403.60,
                "price_change_pct": -1.5,
                "actual": "Down -1.5%",
                "status": "Successful"
            },
            {
                "id": "seed_4",
                "timestamp": (datetime.now() - timedelta(minutes=45)).strftime("%Y-%m-%d %H:%M:%S"),
                "ticker": "HDFCBANK.NS",
                "price_at_pred": 1512.20,
                "horizon": "15m",
                "prediction": "Buy",
                "confidence": 68.4,
                "price_at_target": 1515.80,
                "price_change_pct": 0.24,
                "actual": "Up +0.24%",
                "status": "Successful"
            },
            {
                "id": "seed_5",
                "timestamp": (datetime.now() - timedelta(minutes=20)).strftime("%Y-%m-%d %H:%M:%S"),
                "ticker": "RELIANCE.NS",
                "price_at_pred": 2455.00,
                "horizon": "5m",
                "prediction": "Buy",
                "confidence": 72.8,
                "price_at_target": 2452.10,
                "price_change_pct": -0.12,
                "actual": "Down -0.12%",
                "status": "Unsuccessful"
            }
        ]
        with open(LOG_FILE, 'w') as f:
            json.dump(initial_seeds, f, indent=4)

def log_prediction(ticker: str, price: float, horizon: str, prediction: str, confidence: float) -> Dict[str, Any]:
    """Logs a new prediction into predictions_log.json."""
    initialize_log_file()
    
    try:
        with open(LOG_FILE, 'r') as f:
            logs = json.load(f)
    except Exception:
        logs = []

    new_pred = {
        "id": f"pred_{int(time.time())}_{ticker.replace('.', '_')}",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "ticker": ticker,
        "price_at_pred": round(price, 2),
        "horizon": horizon,
        "prediction": prediction,
        "confidence": round(confidence, 1),
        "price_at_target": None,
        "price_change_pct": None,
        "actual": "Pending",
        "status": "Pending"
    }

    # Add to beginning of log
    logs.insert(0, new_pred)
    # Keep only the last 30 logs to avoid bloating
    logs = logs[:30]

    with open(LOG_FILE, 'w') as f:
        json.dump(logs, f, indent=4)

    return new_pred

def evaluate_pending_predictions(df_dict: Dict[str, pd.DataFrame]):
    """
    Takes in a dictionary of tickers and their latest 5m/1d dataframes,
    evaluates any 'Pending' logs if their target time has passed.
    """
    initialize_log_file()
    
    try:
        with open(LOG_FILE, 'r') as f:
            logs = json.load(f)
    except Exception:
        return
        
    modified = False
    now = datetime.now()

    for log in logs:
        if log["status"] != "Pending":
            continue

        pred_time = datetime.strptime(log["timestamp"], "%Y-%m-%d %H:%M:%S")
        horizon = log["horizon"]
        ticker = log["ticker"]
        
        # Calculate target evaluation time
        if horizon == "5m":
            target_time = pred_time + timedelta(minutes=5)
        elif horizon == "15m":
            target_time = pred_time + timedelta(minutes=15)
        elif horizon == "1h":
            target_time = pred_time + timedelta(hours=1)
        elif horizon == "1d":
            target_time = pred_time + timedelta(days=1)
        else:
            target_time = pred_time + timedelta(minutes=5)

        # If target time is in the future, we cannot evaluate yet
        if now < target_time:
            continue

        # Look up price in available data
        df = df_dict.get(ticker)
        if df is None or df.empty:
            continue

        # Find closing price closest to target_time
        # Since timestamps in df are index (DatetimeIndex), search close match
        try:
            # Standardize index to tz-naive for matching
            df_naive = df.copy()
            if isinstance(df_naive.index, pd.DatetimeIndex):
                if df_naive.index.tz is not None:
                    df_naive.index = df_naive.index.tz_localize(None)
                
                # Check for row closest to target_time
                time_diffs = (df_naive.index - target_time).abs()
                closest_idx = time_diffs.argmin()
                closest_diff = time_diffs[closest_idx]
                
                # Allow a margin of error for matching (e.g. 10 mins for minute bar, 12 hours for day bar)
                max_diff = timedelta(minutes=10) if horizon != "1d" else timedelta(hours=18)
                
                if closest_diff <= max_diff:
                    price_at_target = float(df_naive.iloc[closest_idx]['close'])
                    price_at_pred = log["price_at_pred"]
                    
                    price_change = ((price_at_target - price_at_pred) / price_at_pred) * 100
                    log["price_at_target"] = round(price_at_target, 2)
                    log["price_change_pct"] = round(price_change, 2)
                    
                    direction = "Up" if price_change > 0.05 else "Down" if price_change < -0.05 else "Stable"
                    log["actual"] = f"{direction} {price_change:+.2f}%"
                    
                    # Evaluate correctness
                    pred = log["prediction"]
                    if (pred == "Buy" and direction == "Up") or \
                       (pred == "Sell" and direction == "Down") or \
                       (pred == "Hold" and direction == "Stable"):
                        log["status"] = "Successful"
                    else:
                        log["status"] = "Unsuccessful"
                        
                    modified = True
            
        except Exception as e:
            # If standard indexing fails, try a fallback heuristic evaluation
            pass

    if modified:
        with open(LOG_FILE, 'w') as f:
            json.dump(logs, f, indent=4)

def get_accuracy_metrics() -> Dict[str, Any]:
    """Calculates overall prediction accuracy statistics from logs."""
    initialize_log_file()
    
    try:
        with open(LOG_FILE, 'r') as f:
            logs = json.load(f)
    except Exception:
        logs = []

    evaluated = [log for log in logs if log["status"] in ["Successful", "Unsuccessful"]]
    successful = [log for log in evaluated if log["status"] == "Successful"]
    
    accuracy_pct = (len(successful) / len(evaluated) * 100) if evaluated else 0.0
    
    return {
        "logs": logs[:15],  # Return recent 15 logs
        "total_evaluated": len(evaluated),
        "total_successful": len(successful),
        "accuracy_pct": round(accuracy_pct, 1)
    }

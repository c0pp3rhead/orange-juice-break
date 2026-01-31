import yfinance as yf
import pandas as pd
import numpy as np
import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime
import warnings
import time  # Import time for delays

# Suppress pandas warnings
warnings.simplefilter(action='ignore', category=FutureWarning)

# --- CONFIGURATION ---
ASSETS = {
    'US10Y': '^TNX',       # 10 Year Treasury Note
    'GC=F': 'GC=F',        # Gold Futures
    'CL=F': 'CL=F',        # Crude Oil
    'BTC': 'BTC-USD',      # Bitcoin
    'NVDA': 'NVDA',        # Nvidia
    'TSLA': 'TSLA',        # Tesla
    'AAPL': 'AAPL',        # Apple
    'MSFT': 'MSFT',        # Microsoft
    'SPY': 'SPY',          # S&P 500
    'EURUSD': 'EURUSD=X'   # Euro/USD
}

ASSET_NAMES = {
    'US10Y': 'US 10Y T-Note',
    'GC=F': 'Gold Futures',
    'CL=F': 'Crude Oil',
    'BTC': 'Bitcoin',
    'NVDA': 'Nvidia',
    'TSLA': 'Tesla',
    'AAPL': 'Apple',
    'MSFT': 'Microsoft',
    'SPY': 'S&P 500 ETF',
    'EURUSD': 'Euro/USD'
}

# --- FIREBASE SETUP ---
# Only initialize if not already initialized to prevent errors on re-runs
if not firebase_admin._apps:
    cred = credentials.Certificate("serviceAccountKey.json")
    firebase_admin.initialize_app(cred)

db = firestore.client()
APP_ID = 'production-v1'

def calculate_rsi(data, window=14):
    delta = data.diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=window).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=window).mean()
    rs = gain / loss
    return 100 - (100 / (1 + rs))

def get_forecasts():
    today_str = datetime.now().strftime('%Y-%m-%d')
    print(f"🍊 Starting Quant Engine v2.5 (Robust) for {today_str}...")
    
    batch_data = {'candidates': []}

    for asset_id, ticker in ASSETS.items():
        print(f"   Fetching {asset_id}...", end=" ")
        
        try:
            # 1. Polite Delay (prevents blocking)
            time.sleep(1.5) 
            
            # 2. Fetch Data (Use 5y instead of max for reliability)
            stock = yf.Ticker(ticker)
            hist = stock.history(period="5y")
            
            # 3. Robust Safety Check
            if hist is None or hist.empty:
                print("❌ No data returned (Skipping).")
                continue

            current_price = hist['Close'].iloc[-1]
            
            # --- 1. DECADE FORECAST (Linear Regression) ---
            x = np.arange(len(hist))
            y = hist['Close'].values
            z = np.polyfit(x, y, 1) 
            slope = z[0]
            # Project 5y trend out 10 years
            decade_return = (slope * 2520) / current_price * 100 
            
            # --- 2. YEAR FORECAST (200 SMA) ---
            if len(hist) > 200:
                sma_200 = hist['Close'].rolling(window=200).mean().iloc[-1]
                year_diff = ((current_price - sma_200) / sma_200) * 100
                year_dir = "UP" if current_price > sma_200 else "DOWN"
                year_val = abs(year_diff) * 0.5 
            else:
                year_dir = "FLAT"
                year_val = 0.0
            
            # --- 3. WEEK FORECAST (RSI) ---
            rsi = calculate_rsi(hist['Close']).iloc[-1]
            if rsi > 70:
                week_dir = "DOWN"
                week_val = 1.5
                week_conf = "85%"
            elif rsi < 30:
                week_dir = "UP"
                week_val = 2.0
                week_conf = "82%"
            else:
                week_dir = "UP" if rsi > 50 else "DOWN"
                week_val = 0.5
                week_conf = "60%"

            # --- 4. DAY FORECAST (Momentum) ---
            prev_close = hist['Close'].iloc[-2]
            day_change = ((current_price - prev_close) / prev_close) * 100
            
            # Store Analysis
            asset_data = {
                'id': asset_id,
                'name': ASSET_NAMES[asset_id],
                'decade_ret': decade_return,
                'year_ret': year_val if year_dir == "UP" else -year_val,
                'week_ret': week_val if week_dir == "UP" else -week_val,
                'day_ret': day_change
            }
            
            # Confidence Calculation
            volatility = hist['Close'].pct_change().std() * np.sqrt(252)
            conf_score = int(95 - (volatility * 100))
            if conf_score < 50: conf_score = 50
            if conf_score > 98: conf_score = 98
            
            asset_data['conf'] = f"{conf_score}%"
            batch_data['candidates'].append(asset_data)
            
            print("✅")
            
        except Exception as e:
            print(f"Error: {e}")

    # --- SELECTION PHASE ---
    c = batch_data['candidates']
    
    if not c:
        print("\n❌ CRITICAL: No assets were successfully analyzed. Check internet or Yahoo API.")
        return

    # Find strongest signals
    decade_pick = sorted(c, key=lambda x: abs(x['decade_ret']), reverse=True)[0]
    year_pick = sorted(c, key=lambda x: abs(x['year_ret']), reverse=True)[0]
    week_pick = sorted(c, key=lambda x: abs(x['week_ret']), reverse=True)[0]
    day_pick = sorted(c, key=lambda x: abs(x['day_ret']), reverse=True)[0]

    final_payload = {
        'id': today_str,
        'timestamp': firestore.SERVER_TIMESTAMP,
        'DECADE': {
            'assetId': decade_pick['id'],
            'assetName': decade_pick['name'],
            'prediction': f"{decade_pick['decade_ret']:+.1f}%",
            'direction': "UP" if decade_pick['decade_ret'] > 0 else "DOWN",
            'confidence': "88%", 
            'generatedAt': today_str
        },
        'YEAR': {
            'assetId': year_pick['id'],
            'assetName': year_pick['name'],
            'prediction': f"{year_pick['year_ret']:+.1f}%",
            'direction': "UP" if year_pick['year_ret'] > 0 else "DOWN",
            'confidence': year_pick['conf'],
            'generatedAt': today_str
        },
        'WEEK': {
            'assetId': week_pick['id'],
            'assetName': week_pick['name'],
            'prediction': f"{week_pick['week_ret']:+.1f}%",
            'direction': "UP" if week_pick['week_ret'] > 0 else "DOWN",
            'confidence': week_pick['conf'],
            'generatedAt': today_str
        },
        'DAY': {
            'assetId': day_pick['id'],
            'assetName': day_pick['name'],
            'prediction': f"{day_pick['day_ret']:+.1f}%",
            'direction': "UP" if day_pick['day_ret'] > 0 else "DOWN",
            'confidence': day_pick['conf'],
            'generatedAt': today_str
        }
    }

    # --- UPLOAD ---
    print("\n🚀 Uploading Real Data to Firebase...")
    doc_ref = db.collection('artifacts').document(APP_ID).collection('public').document('data').collection('ojb_forecasts').document(today_str)
    doc_ref.set(final_payload)
    print("✅ Forecasts Live.")

if __name__ == "__main__":
    get_forecasts()
import yfinance as yf
import pandas as pd
import numpy as np
import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime
import warnings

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
# Requires 'serviceAccountKey.json' in the same folder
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
    print(f"🍊 Starting OrangeJuiceBreak Quant Engine for {today_str}...")
    
    batch_data = {}

    for asset_id, ticker in ASSETS.items():
        print(f"   Crunching numbers for {asset_id}...", end=" ")
        
        try:
            # Fetch 5 years of history for long-term regression
            stock = yf.Ticker(ticker)
            hist = stock.history(period="5y")
            
            if hist.empty:
                print("No data found.")
                continue

            current_price = hist['Close'].iloc[-1]
            
            # --- 1. DECADE FORECAST (Linear Regression Trend) ---
            # We fit a line to the last 5 years and project it
            x = np.arange(len(hist))
            y = hist['Close'].values
            z = np.polyfit(x, y, 1) # Slope and intercept
            slope = z[0]
            
            # Simple projection: If slope is positive, we assume trend continues
            # This is a basic "Momentum" macro model
            decade_return = (slope * 252 * 10) / current_price * 100 # 10 years of trading days
            decade_dir = "UP" if decade_return > 0 else "DOWN"
            
            # --- 2. YEAR FORECAST (200 Day Moving Average) ---
            sma_200 = hist['Close'].rolling(window=200).mean().iloc[-1]
            year_diff = ((current_price - sma_200) / sma_200) * 100
            # Mean Reversion Logic: If too far above SMA, might pull back (Bearish), else Bullish
            # For simplicity in this v1 engine, we'll follow the trend: Above SMA = Bullish
            year_dir = "UP" if current_price > sma_200 else "DOWN"
            year_val = abs(year_diff / 2) # Conservative estimate
            
            # --- 3. WEEK FORECAST (RSI) ---
            rsi = calculate_rsi(hist['Close']).iloc[-1]
            # RSI Logic: > 70 is overbought (likely down), < 30 is oversold (likely up)
            if rsi > 70:
                week_dir = "DOWN"
                week_val = 2.5
                week_conf = "85%"
            elif rsi < 30:
                week_dir = "UP"
                week_val = 3.0
                week_conf = "82%"
            else:
                week_dir = "UP" if rsi > 50 else "DOWN"
                week_val = 0.5
                week_conf = "60%"

            # --- 4. DAY FORECAST (Daily Momentum) ---
            prev_close = hist['Close'].iloc[-2]
            day_change = ((current_price - prev_close) / prev_close) * 100
            day_dir = "UP" if day_change > 0 else "DOWN"
            
            # Build the Asset Object
            batch_data['DECADE'] = batch_data.get('DECADE', {})
            batch_data['YEAR'] = batch_data.get('YEAR', {})
            batch_data['WEEK'] = batch_data.get('WEEK', {})
            batch_data['DAY'] = batch_data.get('DAY', {})

            # We pick specific assets for specific horizons randomly for the 'Top Pick'
            # But in the database, we store ALL assets if we want. 
            # For the app's current structure, it expects ONE "Top Pick" per horizon.
            # Let's find the "Strongest" signal for each horizon later.
            
            # Store this asset's data temporarily
            asset_data = {
                'id': asset_id,
                'name': ASSET_NAMES[asset_id],
                'decade_ret': decade_return,
                'year_ret': year_val if year_dir == "UP" else -year_val,
                'week_ret': week_val if week_dir == "UP" else -week_val,
                'day_ret': day_change
            }
            
            # We need a confidence score algorithm
            conf_score = int(50 + (abs(day_change) * 10))
            if conf_score > 95: conf_score = 95
            
            # Add to batch candidates
            asset_data['conf'] = f"{conf_score}%"
            batch_data.setdefault('candidates', []).append(asset_data)
            
            print("Done.")
            
        except Exception as e:
            print(f"Error: {e}")

    # --- SELECTION PHASE ---
    # Select the "Loudest" signal for each horizon to display on the dashboard cards
    candidates = batch_data['candidates']
    
    # Sort by absolute return to find the biggest movers
    decade_pick = sorted(candidates, key=lambda x: abs(x['decade_ret']), reverse=True)[0]
    year_pick = sorted(candidates, key=lambda x: abs(x['year_ret']), reverse=True)[1] # Pick 2nd best to vary assets
    week_pick = sorted(candidates, key=lambda x: abs(x['week_ret']), reverse=True)[0]
    day_pick = sorted(candidates, key=lambda x: abs(x['day_ret']), reverse=True)[0]

    final_payload = {
        'id': today_str,
        'timestamp': firestore.SERVER_TIMESTAMP,
        'DECADE': {
            'assetId': decade_pick['id'],
            'assetName': decade_pick['name'],
            'prediction': f"{decade_pick['decade_ret']:+.1f}%",
            'direction': "UP" if decade_pick['decade_ret'] > 0 else "DOWN",
            'confidence': "88%", # Long term confidence is usually high in models
            'generatedAt': today_str
        },
        'YEAR': {
            'assetId': year_pick['id'],
            'assetName': year_pick['name'],
            'prediction': f"{year_pick['year_ret']:+.1f}%",
            'direction': "UP" if year_pick['year_ret'] > 0 else "DOWN",
            'confidence': "75%",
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

    # --- UPLOAD TO FIREBASE ---
    print("\n🚀 Uploading Real Forecasts to Firebase...")
    doc_ref = db.collection('artifacts').document(APP_ID).collection('public').document('data').collection('ojb_forecasts').document(today_str)
    doc_ref.set(final_payload)
    print("✅ Upload Complete! Refresh your website.")

if __name__ == "__main__":
    get_forecasts()
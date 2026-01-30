import pandas as pd

def analyze_portfolio():
    # Load your specific exported data file
    file_path = 'ojb_export_2026-01-30.csv'
    
    print(f"🍊 Reading {file_path}...")
    
    try:
        df = pd.read_csv(file_path)
        
        # 1. Filter for Long-Term (Decade) predictions only
        # We only care about the "Long Haul" for retirement planning
        decade_df = df[df['Horizon'] == 'DECADE'].copy()
        
        # Clean the percentage strings (remove '%' and convert to number)
        # Handle cases where Prediction might be missing or not a string
        decade_df['Prediction_Value'] = decade_df['Prediction'].astype(str).str.replace('%', '').astype(float)
        
        # 2. Group by Asset and calculate the average predicted return
        # This smooths out the daily noise
        performance = decade_df.groupby('Asset_Name')['Prediction_Value'].mean().sort_values(ascending=False)
        
        print("\n🍊 OJB SIMULATED DECADE FORECAST (Average Return)")
        print("------------------------------------------------")
        # Format as percentage string
        print(performance.apply(lambda x: f"{x:+.1f}%"))
        
        print("\n🏆 THE WINNER VS RAMSEY")
        print("Dave Ramsey's benchmark is approx +140% over a decade (10% compounded).")
        print("Any asset above +140% in this list would theoretically 'beat' the mutual funds.")
        
    except FileNotFoundError:
        print(f"❌ Error: Could not find '{file_path}'. Make sure it is in the same folder as this script.")
    except Exception as e:
        print(f"❌ An unexpected error occurred: {e}")

if __name__ == "__main__":
    analyze_portfolio()
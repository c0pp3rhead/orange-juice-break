import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sun, Calendar, TrendingUp, BarChart3, Droplets, Zap, 
  Clock, Globe, Info, RefreshCw, CheckCircle2, XCircle, History, 
  Target, Coins, Landmark, Activity, Wallet, FileDown, Database
} from 'lucide-react';

import { initializeApp } from 'firebase/app';
import { 
  getFirestore, collection, getDocs, 
  query, orderBy, limit 
} from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';

// --- CONFIGURATION ---
const firebaseConfig = {
  apiKey: "AIzaSyAwW0wJKrtd5SmzrKKGLvpeX6rCdf9SoIM",
  authDomain: "orangejuicebreak-23773.firebaseapp.com",
  projectId: "orangejuicebreak-23773",
  storageBucket: "orangejuicebreak-23773.firebasestorage.app",
  messagingSenderId: "519322173974",
  appId: "1:519322173974:web:2dbcd4534f4add67c66b37"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'production-v1';

const ASSETS = [
  { id: 'US10Y', name: 'US 10Y T-Note', type: 'Bond', icon: Landmark, color: 'text-blue-500' },
  { id: 'GC=F', name: 'Gold Futures', type: 'Futures', icon: Coins, color: 'text-yellow-500' },
  { id: 'CL=F', name: 'Crude Oil', type: 'Futures', icon: Droplets, color: 'text-slate-600' },
  { id: 'BTC', name: 'Bitcoin', type: 'Crypto', icon: Wallet, color: 'text-orange-500' },
  { id: 'NVDA', name: 'Nvidia', type: 'Stock', icon: Zap, color: 'text-green-500' },
  { id: 'TSLA', name: 'Tesla', type: 'Stock', icon: Zap, color: 'text-red-500' },
  { id: 'AAPL', name: 'Apple', type: 'Stock', icon: Activity, color: 'text-slate-400' },
  { id: 'MSFT', name: 'Microsoft', type: 'Stock', icon: Activity, color: 'text-blue-400' },
  { id: 'SPY', name: 'S&P 500 ETF', type: 'ETF', icon: BarChart3, color: 'text-emerald-600' },
  { id: 'EURUSD', name: 'Euro/USD', type: 'Forex', icon: Globe, color: 'text-indigo-500' },
];

const STRATEGIES = {
  DECADE: {
    id: 'DECADE',
    label: 'The Long Haul',
    icon: Globe,
    color: 'bg-indigo-500',
    textColor: 'text-indigo-600',
    technique: 'Macro-Regressions',
    desc: 'Analyzes demographic shifts, secular trends, and all-time history.',
    inputs: ['All-Time History', 'Linear Regression', 'Secular Trend']
  },
  YEAR: {
    id: 'YEAR',
    label: 'Annual Harvest',
    icon: Calendar,
    color: 'bg-amber-500',
    textColor: 'text-amber-600',
    technique: '200-Day Moving Avg',
    desc: 'Identifies the primary annual trend relative to the 200-day average.',
    inputs: ['200 SMA', 'Mean Reversion', 'Trend Velocity']
  },
  WEEK: {
    id: 'WEEK',
    label: 'Weekly Pulp',
    icon: Sun,
    color: 'bg-orange-500',
    textColor: 'text-orange-600',
    technique: 'RSI Momentum',
    desc: 'Detects overbought/oversold conditions on the weekly timeframe.',
    inputs: ['RSI (14)', 'Swing Highs', 'Volume Profile']
  },
  DAY: {
    id: 'DAY',
    label: 'Daily Vitamin',
    icon: Zap,
    color: 'bg-lime-500',
    textColor: 'text-lime-600',
    technique: 'Intraday Volatility',
    desc: 'Captures daily percentage moves and immediate market sentiment.',
    inputs: ['Daily % Change', 'Order Flow', 'Volatility']
  }
};

// --- COMPONENTS ---

const Header = () => (
  <header className="sticky top-0 z-50 border-b border-orange-100 bg-white/80 backdrop-blur-md">
    <div className="container mx-auto flex h-16 items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 text-white shadow-lg shadow-orange-200">
          <Droplets size={20} fill="currentColor" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-slate-800">
            OrangeJuice<span className="text-orange-500">Break</span>
          </h1>
          <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">
            Freshly Squeezed Alpha
          </p>
        </div>
      </div>
      <div className="hidden items-center gap-6 md:flex">
        <span className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600 border border-emerald-100">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Real Market Data
        </span>
      </div>
    </div>
  </header>
);

const TimeframeCard = ({ strategy, prediction, isActive, onClick }) => {
  const Icon = strategy.icon;
  const hasData = !!prediction;
  
  return (
    <button 
      onClick={onClick}
      className={`group relative flex w-full flex-col items-start overflow-hidden rounded-2xl border p-6 text-left transition-all duration-300 ${
        isActive 
          ? 'border-orange-200 bg-orange-50/80 shadow-xl shadow-orange-100 ring-2 ring-orange-400 ring-offset-2' 
          : 'border-slate-100 bg-white hover:border-orange-100 hover:bg-orange-50/30 hover:shadow-lg'
      }`}
    >
      <div className="mb-4 flex w-full items-center justify-between">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${strategy.color} text-white shadow-sm`}>
          <Icon size={24} />
        </div>
        {hasData && (
             <span className="font-mono text-xs font-bold text-slate-400">{prediction.assetId}</span>
        )}
      </div>
      <h3 className="mb-1 text-lg font-bold text-slate-800">{strategy.label}</h3>
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400 mb-2">{strategy.id}</p>
      
      {hasData ? (
          <div className="mt-auto w-full">
            <div className={`text-2xl font-black ${prediction.direction === 'UP' ? 'text-emerald-500' : 'text-rose-500'}`}>
                {prediction.prediction}
            </div>
             <div className="h-1 w-full bg-slate-100 rounded-full mt-2 overflow-hidden">
                <div className="h-full bg-orange-400 rounded-full" style={{width: prediction.confidence.replace('%', '') + '%'}}></div>
            </div>
             <p className="text-[10px] text-right text-slate-400 mt-1">{prediction.confidence} Conf.</p>
          </div>
      ) : (
          <div className="mt-auto w-full">
              <div className="text-xs font-mono text-slate-400">WAITING FOR SIGNAL...</div>
          </div>
      )}
      
      {isActive && (
        <div className="absolute right-4 top-4">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex h-3 w-3 rounded-full bg-orange-500"></span>
          </span>
        </div>
      )}
    </button>
  );
};

const AnalysisPanel = ({ strategy, prediction, loading }) => {
  const assetDetails = prediction ? ASSETS.find(a => a.id === prediction.assetId) : null;

  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-2xl shadow-slate-100 md:p-12">
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Left: Technique */}
        <div className="flex-1">
          <div className="mb-6 flex items-center gap-2">
            <span className={`rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-widest ${strategy.textColor}`}>
              Forecasting Engine
            </span>
            <span className="text-xs text-slate-400">Real Data v2.4</span>
          </div>
          <h2 className="mb-4 text-3xl font-black text-slate-800 lg:text-4xl">
            {strategy.technique}
          </h2>
          <p className="mb-8 text-lg leading-relaxed text-slate-500">
            {strategy.desc}
          </p>
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase text-slate-400">Input Variables</h4>
            <div className="flex flex-wrap gap-2">
              {strategy.inputs.map((point) => (
                <div key={point} className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600">
                  <BarChart3 size={14} className="text-orange-400" />
                  {point}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: The Forecast */}
        <div className="relative flex-1 rounded-2xl bg-slate-50 p-6 lg:p-10 overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
          
          <div className="relative flex h-full flex-col items-center justify-center text-center z-10">
            {loading ? (
              <div className="flex flex-col items-center">
                 <RefreshCw size={48} className="animate-spin text-orange-500 mb-4" />
                 <p className="animate-pulse font-bold text-orange-500">LOADING DATA...</p>
              </div>
            ) : !prediction ? (
               <div className="flex flex-col items-center">
                 <p className="font-bold text-slate-400">NO FORECAST GENERATED FOR TODAY.</p>
                 <p className="text-xs text-slate-400 mt-2">Run the Quant Engine to populate.</p>
              </div>
            ) : (
              <>
                 <div className="mb-6">
                  <p className="mb-2 text-sm font-bold uppercase tracking-widest text-slate-400">Top Predicted Asset</p>
                  <div className="flex items-center justify-center gap-2">
                      {assetDetails && <assetDetails.icon size={28} className={assetDetails.color} />}
                      <h3 className="text-3xl font-black text-slate-800">{prediction.assetName}</h3>
                  </div>
                  <span className="text-xs font-mono text-slate-400">{prediction.assetId} • {assetDetails?.type}</span>
                </div>
                
                <div className={`flex items-baseline gap-2 text-6xl font-black ${prediction.direction === 'UP' ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {prediction.prediction}
                </div>
                <div className="mb-8 text-sm font-medium text-slate-400 mt-2">
                    {strategy.id === 'DECADE' ? 'Projected 10y Return' : strategy.id === 'YEAR' ? 'Projected 12m Return' : strategy.id === 'WEEK' ? 'Next 7 Days' : 'Next 24 Hours'}
                </div>

                <div className="w-full bg-white rounded-xl p-4 shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-bold text-slate-500 uppercase">Model Confidence</span>
                        <span className="text-xs font-bold text-orange-500">{prediction.confidence}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                         <div className="h-full bg-orange-500 rounded-full transition-all duration-1000" style={{width: prediction.confidence}}></div>
                    </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN COMPONENT ---

export default function OrangeJuiceBreak() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('DECADE');
  const [todayForecast, setTodayForecast] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // 1. Auth
  useEffect(() => {
    const init = async () => { try { await signInAnonymously(auth); } catch (e) {} };
    init();
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  // 2. Fetch Data (NO FAKE DATA GENERATION)
  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      setLoading(true);
      const collectionRef = collection(db, 'artifacts', appId, 'public', 'data', 'ojb_forecasts');
      
      try {
        // Fetch ALL history ordered by date
        const qHistory = query(collectionRef, orderBy('timestamp', 'desc'), limit(50));
        const snapshot = await getDocs(qHistory);
        
        if (!snapshot.empty) {
            const fetchedHistory = snapshot.docs.map(d => d.data());
            // Use the MOST RECENT entry as "Today's" forecast
            // This is safer than looking for exact date string incase of timezone issues
            setTodayForecast(fetchedHistory[0]); 
            setHistory(fetchedHistory);
        }
      } catch (err) {
        console.error("Data fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  // Flatten history for the table
  const tableData = useMemo(() => {
    const rows = [];
    history.forEach(day => {
       Object.keys(STRATEGIES).forEach(stratKey => {
           if (day[stratKey]) {
                const predictionVal = parseFloat(day[stratKey].prediction.replace('%', ''));
                rows.push({
                    date: day.id,
                    strategy: stratKey,
                    asset: day[stratKey].assetId,
                    predicted: predictionVal,
                    actual: "PENDING", // Real verification requires price checking later
                    status: 'WAIT'
                });
           }
       });
    });
    return rows; 
  }, [history]);

  return (
    <div className="min-h-screen w-full bg-[#FAFAF9] font-sans selection:bg-orange-200 text-slate-900">
      <Header />
      <main className="container mx-auto px-4 py-12 md:px-6">
        
        {/* Hero Section */}
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-orange-600 mb-6">
             <Calendar size={12} /> Daily Forecast Generated
          </div>
          <h2 className="mb-6 text-4xl font-black tracking-tight text-slate-900 md:text-6xl">
            Pick your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500">Time Horizon.</span>
          </h2>
          <p className="text-lg text-slate-500">
            We track the Top 10 global investment vehicles using four distinct algorithmic approaches.
            Forecasts are generated daily using <b>real market data</b>.
          </p>
        </div>

        {/* Strategies Grid */}
        <div className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(STRATEGIES).map((strat) => (
            <TimeframeCard 
              key={strat.id} 
              strategy={strat} 
              prediction={todayForecast ? todayForecast[strat.id] : null}
              isActive={activeTab === strat.id}
              onClick={() => setActiveTab(strat.id)}
            />
          ))}
        </div>

        {/* Dynamic Analysis Panel */}
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <AnalysisPanel 
            strategy={STRATEGIES[activeTab]} 
            prediction={todayForecast ? todayForecast[activeTab] : null}
            loading={loading}
          />
        </div>

        {/* The Tracked Basket */}
        <div className="mt-24 mb-16">
            <h3 className="mb-8 flex items-center gap-2 text-xl font-bold text-slate-900">
                <Target size={24} className="text-slate-400" />
                The Tracked Basket (Top 10)
            </h3>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                {ASSETS.map((asset) => (
                    <div key={asset.id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-transform hover:-translate-y-1">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 ${asset.color}`}>
                            <asset.icon size={20} />
                        </div>
                        <div className="overflow-hidden">
                            <p className="truncate text-sm font-bold text-slate-800">{asset.name}</p>
                            <p className="text-xs font-medium text-slate-400">{asset.type}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* The Taste Test (History) */}
        <div className="rounded-3xl bg-slate-900 p-8 text-slate-200 md:p-12 mb-12">
            <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-orange-400">
                        <History size={20} />
                        <h3 className="text-sm font-bold uppercase tracking-widest">Model Accountability</h3>
                    </div>
                    <h2 className="text-3xl font-black text-white md:text-4xl">The Taste Test</h2>
                    <p className="mt-2 max-w-xl text-slate-400">
                        We don't delete bad calls. Every daily forecast is saved to the public ledger. 
                        We evaluate accuracy by comparing the forecast target against actual market movement.
                    </p>
                </div>
            </div>

            <div className="max-h-[500px] overflow-y-auto rounded-xl border border-slate-800 bg-slate-950/50">
                <table className="w-full min-w-[600px] text-left">
                    <thead className="sticky top-0 bg-slate-950 z-10">
                    <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500">
                        <th className="p-4 font-medium">Date</th>
                        <th className="p-4 font-medium">Horizon</th>
                        <th className="p-4 font-medium">Asset Pick</th>
                        <th className="p-4 font-medium text-right">Forecast</th>
                        <th className="p-4 font-medium text-right">Actual</th>
                        <th className="p-4 font-medium">Result</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                    {tableData.length === 0 ? (
                        <tr><td colSpan="6" className="p-8 text-center text-slate-500">No historical data available. Run the Quant Engine to begin.</td></tr>
                    ) : (
                        tableData.slice(0, 100).map((row, idx) => {
                            return (
                            <tr key={idx} className="group transition-colors hover:bg-slate-800/30">
                                <td className="p-4 font-mono text-sm text-slate-400">{row.date}</td>
                                <td className="p-4">
                                <span className={`rounded px-2 py-1 text-[10px] font-bold ${
                                    row.strategy === 'DAY' ? 'bg-lime-900 text-lime-400' :
                                    row.strategy === 'WEEK' ? 'bg-orange-900 text-orange-400' :
                                    row.strategy === 'YEAR' ? 'bg-amber-900 text-amber-400' :
                                    'bg-indigo-900 text-indigo-400'
                                }`}>
                                    {row.strategy}
                                </span>
                                </td>
                                <td className="p-4 font-bold text-white">{row.asset}</td>
                                <td className="p-4 text-right font-mono text-sm text-slate-300">
                                {row.predicted > 0 ? '+' : ''}{row.predicted}%
                                </td>
                                <td className="p-4 text-right font-mono text-sm font-bold text-slate-500">
                                 PENDING
                                </td>
                                <td className="p-4">
                                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                                    <Clock size={16} />
                                    WAIT
                                </div>
                                </td>
                            </tr>
                            );
                        })
                    )}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Footer */}
        <div className="mt-20 border-t border-slate-200 pt-12 text-center text-slate-400">
             <p className="text-xs mb-4">OrangeJuiceBreak v2.3 • Real Market Data Powered by Yahoo Finance</p>
             <p className="text-[10px]">Disclaimer: Forecasts are generated by algorithmic models for entertainment purposes. Not financial advice.</p>
        </div>

      </main>
    </div>
  );
}
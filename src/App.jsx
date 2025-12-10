import React, { useState } from 'react';
import { 
  Sun, 
  Calendar, 
  TrendingUp, 
  BarChart3, 
  ArrowRight, 
  Droplets,
  Zap,
  Clock,
  Globe,
  Info,
  ChevronRight,
  RefreshCw,
  CheckCircle2,
  XCircle,
  History,
  ArrowUpRight,
  ArrowDownRight,
  Filter
} from 'lucide-react';

// --- MOCK DATA & FORECASTING LOGIC SIMULATION ---

const STRATEGIES = {
  DECADE: {
    id: 'DECADE',
    label: 'The Long Haul',
    icon: Globe,
    color: 'bg-orange-500',
    textColor: 'text-orange-600',
    technique: 'Macro-Economic Regression',
    desc: 'Analyzing demographic shifts, technological adoption curves (S-Curves), and geopolitical stability.',
    topPick: 'Clean Energy & Fusion',
    prediction: '+850%',
    timeframe: 'by 2035',
    dataPoints: ['Pop. Growth', 'Carbon Regs', 'AI Power Demand']
  },
  YEAR: {
    id: 'YEAR',
    label: 'Annual Harvest',
    icon: Calendar,
    color: 'bg-amber-400',
    textColor: 'text-amber-600',
    technique: 'Discounted Cash Flow (DCF)',
    desc: 'Calculating intrinsic value based on future cash flow projections and sector rotation cycles.',
    topPick: 'Semiconductors',
    prediction: '+24%',
    timeframe: 'by Q4 2025',
    dataPoints: ['P/E Ratio', 'Interest Rates', 'Supply Chain']
  },
  MONTH: {
    id: 'MONTH',
    label: 'Monthly Squeeze',
    icon: Sun,
    color: 'bg-yellow-400',
    textColor: 'text-yellow-600',
    technique: 'Sentiment Analysis (NLP)',
    desc: 'Scraping news headlines, Reddit, and analyst ratings to determine short-term market mood.',
    topPick: 'Consumer Discretionary',
    prediction: '+5.2%',
    timeframe: 'in Jan',
    dataPoints: ['Social Volume', 'Hedge Fund Flows', 'Seasonality']
  },
  DAY: {
    id: 'DAY',
    label: 'Daily Vitamin',
    icon: Zap,
    color: 'bg-lime-400',
    textColor: 'text-lime-600',
    technique: 'Technical Momentum (RSI/MACD)',
    desc: 'Algorithmic detection of overbought/oversold conditions and volume breakouts.',
    topPick: 'Crypto Volatility Index',
    prediction: '+1.8%',
    timeframe: 'Intraday',
    dataPoints: ['Order Book', 'RSI Divergence', 'Volume Spike']
  }
};

// --- MOCK HISTORY DATA ("THE TASTE TEST") ---
const HISTORY_DATA = [
  { id: 1, date: '2025-11-15', strategy: 'MONTH', asset: 'INTC (Intel)', predicted: 20.5, actual: 18.2, status: 'Sweet' },
  { id: 2, date: '2025-12-01', strategy: 'DAY', asset: 'TSLA (Tesla)', predicted: 2.1, actual: -0.5, status: 'Sour' },
  { id: 3, date: '2025-10-01', strategy: 'MONTH', asset: 'NVDA (Nvidia)', predicted: 8.4, actual: 12.1, status: 'Sweet' },
  { id: 4, date: '2024-01-01', strategy: 'YEAR', asset: 'Solar ETF', predicted: 45.0, actual: 12.3, status: 'Sour' },
  { id: 5, date: '2025-12-02', strategy: 'DAY', asset: 'BTC (Bitcoin)', predicted: -1.5, actual: -1.8, status: 'Sweet' },
  { id: 6, date: '2025-11-01', strategy: 'MONTH', asset: 'AMZN (Amazon)', predicted: 5.0, actual: 4.8, status: 'Sweet' },
];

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
        <a href="#strategies" className="text-sm font-medium text-slate-500 hover:text-orange-500">Strategies</a>
        <a href="#tastetest" className="text-sm font-medium text-slate-500 hover:text-orange-500">Performance</a>
        <button className="rounded-full bg-slate-900 px-5 py-2 text-sm font-bold text-white transition-transform hover:scale-105 hover:bg-orange-600">
          Get Early Access
        </button>
      </div>
    </div>
  </header>
);

const TimeframeCard = ({ strategy, isActive, onClick }) => {
  const Icon = strategy.icon;
  
  return (
    <button 
      onClick={onClick}
      className={`group relative flex w-full flex-col items-start overflow-hidden rounded-2xl border p-6 text-left transition-all duration-300 ${
        isActive 
          ? 'border-orange-200 bg-orange-50/80 shadow-xl shadow-orange-100 ring-2 ring-orange-400 ring-offset-2' 
          : 'border-slate-100 bg-white hover:border-orange-100 hover:bg-orange-50/30 hover:shadow-lg'
      }`}
    >
      <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${strategy.color} text-white shadow-sm`}>
        <Icon size={24} />
      </div>
      <h3 className="mb-1 text-lg font-bold text-slate-800">{strategy.label}</h3>
      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{strategy.id}</p>
      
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

const AnalysisPanel = ({ strategy }) => {
  const [isSqueezing, setIsSqueezing] = useState(false);
  const [showResult, setShowResult] = useState(true);

  const handleSqueeze = () => {
    setIsSqueezing(true);
    setShowResult(false);
    setTimeout(() => {
      setIsSqueezing(false);
      setShowResult(true);
    }, 1200);
  };

  return (
    <div className="rounded-3xl border border-slate-100 bg-white p-8 shadow-2xl shadow-slate-100 md:p-12">
      <div className="flex flex-col gap-8 lg:flex-row">
        
        {/* Left Column: The "Why" */}
        <div className="flex-1">
          <div className="mb-6 flex items-center gap-2">
            <span className={`rounded-full bg-slate-100 px-3 py-1 text-xs font-bold uppercase tracking-widest ${strategy.textColor}`}>
              Forecasting Engine
            </span>
            <span className="text-xs text-slate-400">Model v2.4</span>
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
              {strategy.dataPoints.map((point) => (
                <div key={point} className="flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-600">
                  <BarChart3 size={14} className="text-orange-400" />
                  {point}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: The "What" (The Juice) */}
        <div className="relative flex-1 rounded-2xl bg-slate-50 p-6 lg:p-10">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
          
          <div className="relative flex h-full flex-col items-center justify-center text-center">
            {isSqueezing ? (
              <div className="flex flex-col items-center">
                <RefreshCw size={48} className="animate-spin text-orange-500 mb-4" />
                <p className="animate-pulse font-bold text-orange-500">SQUEEZING DATA...</p>
              </div>
            ) : showResult ? (
              <>
                <div className="mb-6">
                  <p className="mb-2 text-sm font-bold uppercase tracking-widest text-slate-400">Top Predicted Asset</p>
                  <h3 className="text-3xl font-black text-slate-800">{strategy.topPick}</h3>
                </div>
                
                <div className={`flex items-baseline gap-2 text-5xl font-black ${strategy.textColor}`}>
                  {strategy.prediction}
                </div>
                <div className="mb-8 text-sm font-medium text-slate-400">{strategy.timeframe}</div>

                <button 
                  onClick={handleSqueeze}
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-4 font-bold text-white transition-all hover:bg-orange-600 active:scale-95"
                >
                  <RefreshCw size={18} className="transition-transform group-hover:rotate-180" />
                  Refresh Forecast
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

const TasteTestSection = () => {
  const [filter, setFilter] = useState('ALL');

  const filteredData = filter === 'ALL' 
    ? HISTORY_DATA 
    : HISTORY_DATA.filter(item => item.strategy === filter);

  return (
    <div id="tastetest" className="mt-24 rounded-3xl bg-slate-900 p-8 text-slate-200 md:p-12">
      <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-orange-400">
            <History size={20} />
            <h3 className="text-sm font-bold uppercase tracking-widest">Model Accountability</h3>
          </div>
          <h2 className="text-3xl font-black text-white md:text-4xl">The Taste Test</h2>
          <p className="mt-2 max-w-xl text-slate-400">
            We track every prediction. If our models are sour, we show it. Transparency is the only way to refine the recipe.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 rounded-lg bg-slate-800 p-1">
          {['ALL', 'DAY', 'MONTH', 'YEAR', 'DECADE'].map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`rounded px-3 py-1 text-xs font-bold transition-colors ${
                filter === t ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/50">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950 text-xs uppercase tracking-wider text-slate-500">
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Model</th>
                <th className="p-4 font-medium">Asset</th>
                <th className="p-4 font-medium text-right">Predicted</th>
                <th className="p-4 font-medium text-right">Actual</th>
                <th className="p-4 font-medium text-right">Diff</th>
                <th className="p-4 font-medium">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredData.map((row) => {
                const isSweet = row.status === 'Sweet';
                const diff = (row.actual - row.predicted).toFixed(1);
                
                return (
                  <tr key={row.id} className="group transition-colors hover:bg-slate-800/30">
                    <td className="p-4 font-mono text-sm text-slate-400">{row.date}</td>
                    <td className="p-4">
                      <span className={`rounded px-2 py-1 text-[10px] font-bold ${
                        row.strategy === 'DAY' ? 'bg-lime-900 text-lime-400' :
                        row.strategy === 'MONTH' ? 'bg-yellow-900 text-yellow-400' :
                        row.strategy === 'YEAR' ? 'bg-amber-900 text-amber-400' :
                        'bg-orange-900 text-orange-400'
                      }`}>
                        {row.strategy}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-white">{row.asset}</td>
                    <td className="p-4 text-right font-mono text-sm text-slate-300">
                      {row.predicted > 0 ? '+' : ''}{row.predicted}%
                    </td>
                    <td className="p-4 text-right font-mono text-sm font-bold text-white">
                       {row.actual > 0 ? '+' : ''}{row.actual}%
                    </td>
                    <td className="p-4 text-right">
                       <span className={`font-mono text-xs ${diff >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                         {diff > 0 ? '+' : ''}{diff}%
                       </span>
                    </td>
                    <td className="p-4">
                      <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${
                        isSweet ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {isSweet ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                        {row.status}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default function OrangeJuiceBreak() {
  const [activeTab, setActiveTab] = useState('YEAR');

  return (
    <div className="min-h-screen w-full bg-[#FAFAF9] font-sans selection:bg-orange-200">
      <Header />
      
      <main className="container mx-auto px-4 py-12 md:px-6">
        
        {/* Hero Text */}
        <div className="mx-auto mb-16 max-w-3xl text-center">
          <h2 className="mb-6 text-4xl font-black tracking-tight text-slate-900 md:text-6xl">
            Pick your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500">Time Horizon.</span>
          </h2>
          <p className="text-lg text-slate-500">
            Different times require different math. We use four distinct algorithmic approaches to forecast value across the decade, year, month, and day.
          </p>
        </div>

        {/* Grid Selection */}
        <div id="strategies" className="mb-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Object.values(STRATEGIES).map((strat) => (
            <TimeframeCard 
              key={strat.id} 
              strategy={strat} 
              isActive={activeTab === strat.id}
              onClick={() => setActiveTab(strat.id)}
            />
          ))}
        </div>

        {/* Dynamic Analysis Panel */}
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <AnalysisPanel strategy={STRATEGIES[activeTab]} />
        </div>

        {/* New Performance Tracking Section */}
        <TasteTestSection />

        {/* Educational Footer */}
        <div className="mt-20 grid grid-cols-1 gap-8 border-t border-slate-200 pt-12 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-500">
              <Info size={20} />
            </div>
            <h4 className="mb-2 font-bold text-slate-800">Quantitative Core</h4>
            <p className="text-sm text-slate-500">
              Our proprietary engines utilize advanced statistical modeling and custom regression analysis to process market data.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-500">
              <Clock size={20} />
            </div>
            <h4 className="mb-2 font-bold text-slate-800">Real-Time Data</h4>
            <p className="text-sm text-slate-500">
              Short-term models ingest tick-data via WebSocket, while long-term models aggregate quarterly GDP reports.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-500">
              <Zap size={20} />
            </div>
            <h4 className="mb-2 font-bold text-slate-800">No Financial Advice</h4>
            <p className="text-sm text-slate-500">
              These are probabilistic models for educational purposes. Always do your own research before sipping.
            </p>
          </div>
        </div>

      </main>
    </div>
  );
}
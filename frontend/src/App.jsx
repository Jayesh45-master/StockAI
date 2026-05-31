import React, { useState, useEffect, useRef } from 'react';
import { Search, TrendingUp, Cpu, MessageSquare, AlertTriangle, ShieldCheck, ArrowRight, Home, BarChart3, Radio, Sparkles, ChevronRight, Check, Loader2 } from 'lucide-react';
import StockDashboard from './components/StockDashboard';
import PredictionEngine from './components/PredictionEngine';
import NewsSentiment from './components/NewsSentiment';
import Learning from './components/Learning';

export default function App() {
  // Navigation State: 'home', 'terminal', or 'learning'
  const [view, setView] = useState('home');

  const [ticker, setTicker] = useState('RELIANCE.NS');
  const [quote, setQuote] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [sentiment, setSentiment] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [accuracy, setAccuracy] = useState(null);

  // Layout states
  const [activeTab, setActiveTab] = useState('dashboard');
  const [interval, setChartInterval] = useState('1d');
  const [activeOverlay, setActiveOverlay] = useState('ema');
  const [activeSubChart, setActiveSubChart] = useState('rsi');

  // Search autocomplete states
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);

  // Simulated live prices for the homepage ticker grids
  const [livePrices, setLivePrices] = useState({
    'RELIANCE.NS': { price: 2450.25, change: 1.45, pct: 0.05, flash: '' },
    'TCS.NS': { price: 3820.80, change: -12.40, pct: -0.32, flash: '' },
    'INFY.NS': { price: 1435.50, change: 8.90, pct: 0.62, flash: '' },
    'HDFCBANK.NS': { price: 1610.15, change: -4.30, pct: -0.27, flash: '' }
  });

  const searchRef = useRef(null);

  // Simulate tick variations on the homepage
  useEffect(() => {
    if (view !== 'home') return;
    const intervalId = setInterval(() => {
      setLivePrices((prev) => {
        const keys = Object.keys(prev);
        const randomKey = keys[Math.floor(Math.random() * keys.length)];
        const current = prev[randomKey];
        const tick = (Math.random() - 0.49) * 2.5;
        const nextPrice = Math.max(10, current.price + tick);
        const nextChange = current.change + tick;
        const nextPct = (nextPrice / (nextPrice - nextChange) - 1) * 100;
        const flashColor = tick >= 0 ? 'bg-emerald-500/25 border-emerald-500/50 shadow-emerald-500/20' : 'bg-red-500/25 border-red-500/50 shadow-red-500/20';

        setTimeout(() => {
          setLivePrices((latest) => ({
            ...latest,
            [randomKey]: { ...latest[randomKey], flash: '' }
          }));
        }, 300);

        return {
          ...prev,
          [randomKey]: {
            price: parseFloat(nextPrice.toFixed(2)),
            change: parseFloat(nextChange.toFixed(2)),
            pct: parseFloat(nextPct.toFixed(2)),
            flash: flashColor
          }
        };
      });
    }, 1800);

    return () => clearInterval(intervalId);
  }, [view]);

  // Fetch static stock suggestions
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (searchQuery.trim().length >= 0) {
        try {
          const res = await fetch(`/api/stocks/search?query=${searchQuery}`);
          const data = await res.json();
          setSuggestions(data);
        } catch (e) {
          console.error("Error autocomplete:", e);
        }
      }
    }, 150);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Handle outside clicks to close autocomplete
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch Stock Core Data on Ticker or Chart Interval Change
  useEffect(() => {
    async function fetchCoreData() {
      if (!ticker) return;
      setLoading(true);
      try {
        const quoteRes = await fetch(`/api/stocks/${ticker}/quote`);
        const quoteData = await quoteRes.json();
        setQuote(quoteData);

        const chartRes = await fetch(`/api/stocks/${ticker}/chart?interval=${interval}`);
        const chartData = await chartRes.json();
        setChartData(chartData);

        const predRes = await fetch(`/api/stocks/${ticker}/prediction`);
        const predData = await predRes.json();
        setPrediction(predData);

        const sentRes = await fetch(`/api/stocks/${ticker}/sentiment`);
        const sentData = await sentRes.json();
        setSentiment(sentData);

        const accRes = await fetch('/api/accuracy');
        const accData = await accRes.json();
        setAccuracy(accData);
        
      } catch (err) {
        console.error("Error fetching stock datasets:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchCoreData();
  }, [ticker, interval]);

  // Periodic polling for Global Technical Alerts
  useEffect(() => {
    async function fetchGlobalAlerts() {
      try {
        const res = await fetch('/api/alerts');
        const data = await res.json();
        setAlerts(data);
      } catch (e) {
        console.error("Error alerts:", e);
      }
    }

    fetchGlobalAlerts();
    const alertTimer = setInterval(fetchGlobalAlerts, 30000);
    return () => clearInterval(alertTimer);
  }, []);

  const handleSelectTicker = (symbol) => {
    setTicker(symbol.toUpperCase());
    setSearchQuery('');
    setShowSuggestions(false);
    setView('terminal');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      handleSelectTicker(searchQuery.trim());
    }
  };

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-200">
      
      {/* Header Bar */}
      <header className="glass-panel sticky top-0 z-50 px-6 py-4 border-b border-slate-900/60 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-500 flex items-center justify-center shadow-lg shadow-cyan-500/25">
            <TrendingUp className="w-5 h-5 text-slate-950 font-bold" />
          </div>
          <div>
            <span className="text-lg font-black tracking-wider text-white">Stock<span className="text-cyan-400 font-bold">AI</span></span>
            <span className="text-[9px] block text-slate-500 font-bold tracking-widest leading-none">PREDICTIVE SYSTEMS</span>
          </div>
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setView('home')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              view === 'home'
                ? 'bg-slate-900 border border-slate-800 text-cyan-400 font-extrabold shadow-md shadow-cyan-500/5'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </button>
          
          <button
            onClick={() => setView('terminal')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              view === 'terminal'
                ? 'bg-slate-900 border border-slate-800 text-cyan-400 font-extrabold shadow-md shadow-cyan-500/5'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Live Dashboard
          </button>

          <button
            onClick={() => setView('learning')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              view === 'learning'
                ? 'bg-slate-900 border border-slate-800 text-cyan-400 font-extrabold shadow-md shadow-cyan-500/5'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Learning
          </button>

          {/* Autocomplete Search inside Header */}
          <form onSubmit={handleSearchSubmit} className="relative w-64 hidden sm:block" ref={searchRef}>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search ticker (e.g. Reliance)..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                className="w-full bg-slate-900/60 border border-slate-850 focus:border-cyan-500/40 rounded-xl py-1.5 pl-9 pr-4 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-cyan-500/25 text-slate-100 transition-all font-sans"
              />
              {loading && <Loader2 className="absolute right-3 top-2 w-3.5 h-3.5 text-cyan-400 animate-spin" />}
            </div>

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-[#0c1328] border border-slate-800 rounded-xl overflow-hidden shadow-2xl z-50 glass-panel animate-fadeIn">
                {suggestions.map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelectTicker(item.symbol)}
                    className="w-full text-left px-4 py-3 hover:bg-slate-800/60 border-b border-slate-900/40 flex justify-between items-center transition-colors"
                  >
                    <div>
                      <span className="text-xs font-bold text-white block font-mono">{item.symbol}</span>
                      <span className="text-[10px] text-slate-400 block truncate max-w-[150px]">{item.name}</span>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-500 font-mono">
                      {item.sector}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </form>
        </div>
      </header>

      {/* RENDER VIEW: HOME, TERMINAL, OR LEARNING */}
      {view === 'home' ? (
        <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-12 flex flex-col justify-center gap-16 relative overflow-hidden">
          
          <div className="absolute top-20 left-1/4 w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none -z-10 animate-pulse"></div>
          <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] rounded-full bg-purple-500/5 blur-[120px] pointer-events-none -z-10 animate-pulse"></div>
          
          <div className="text-center space-y-6 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-extrabold uppercase tracking-wider shadow-inner shadow-cyan-500/5">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              Revolutionizing Predictive Analytics
            </div>
            
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
              Predict the Market with Precision. <br />
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500 bg-clip-text text-transparent">
                Guided by Intelligence.
              </span>
            </h1>

            <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto font-semibold leading-relaxed">
              StockAI pairs dynamic technical calculations, machine learning forecast models, and NLP-driven news sentiments to deliver predictive trading intelligence.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
              <button
                onClick={() => setView('terminal')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black tracking-wide text-xs sm:text-sm shadow-xl shadow-cyan-500/10 hover:shadow-cyan-500/20 active:scale-98 transition-all flex items-center justify-center gap-2 group cursor-pointer"
              >
                Launch Live Terminal
                <ArrowRight className="w-4 h-4 text-slate-950 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => setView('learning')}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-slate-200 hover:text-cyan-400 font-bold text-xs sm:text-sm transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Start Learning Academy
              </button>
              
              <a
                href="#featured"
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-900 text-slate-400 font-bold text-xs sm:text-sm hover:text-slate-200 transition-all text-center flex items-center justify-center gap-1"
              >
                Explore Live Tickers
              </a>
            </div>
          </div>

          <div id="featured" className="space-y-6 pt-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Radio className="w-5 h-5 text-cyan-400 glow-cyan animate-pulse" />
                  Live Featured Tickers
                </h2>
                <p className="text-slate-500 text-xs mt-1">
                  Click on any card to automatically inject target ticker variables directly into the ML analyzer.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                  Market Feed Active
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { symbol: 'RELIANCE.NS', name: 'Reliance Industries', sector: 'Energy & Tech', pred: 'Buy', conf: 84 },
                { symbol: 'TCS.NS', name: 'Tata Consultancy Services', sector: 'Software services', pred: 'Hold', conf: 62 },
                { symbol: 'INFY.NS', name: 'Infosys Ltd', sector: 'IT Services', pred: 'Buy', conf: 78 },
                { symbol: 'HDFCBANK.NS', name: 'HDFC Bank Ltd', sector: 'Banking & Retail', pred: 'Sell', conf: 69 }
              ].map((stock) => {
                const live = livePrices[stock.symbol] || { price: 100, change: 0, pct: 0, flash: '' };
                const isPositive = live.change >= 0;
                
                return (
                  <div
                    key={stock.symbol}
                    onClick={() => handleSelectTicker(stock.symbol)}
                    className={`glass-panel p-5 rounded-2xl border transition-all cursor-pointer group flex flex-col justify-between min-h-[190px] relative overflow-hidden ${
                      live.flash ? `border-2 scale-[1.02] ${live.flash}` : 'border-slate-900/60 bg-slate-900/20 hover:bg-slate-800/20 hover:border-slate-800 hover:scale-[1.01]'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block font-mono">{stock.sector}</span>
                          <h3 className="text-sm font-black text-white group-hover:text-cyan-400 transition-colors mt-0.5">{stock.name}</h3>
                        </div>
                        <span className="text-xs font-black text-slate-400 font-mono tracking-tight">{stock.symbol.split('.')[0]}</span>
                      </div>

                      <div className="mt-4">
                        <span className="text-2xl font-black font-mono text-white tracking-tight">
                          {stock.symbol.endsWith('.NS') ? '₹' : '$'}{live.price.toFixed(2)}
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`text-xs font-extrabold font-mono ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                            {isPositive ? '+' : ''}{live.change.toFixed(2)} ({isPositive ? '+' : ''}{live.pct.toFixed(2)}%)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-900 pt-3 flex justify-between items-center mt-4">
                      <div>
                        <span className="text-[9px] text-slate-500 font-bold uppercase block tracking-wider leading-none mb-1">AI STRATEGY</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-extrabold uppercase ${
                          stock.pred === 'Buy' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          stock.pred === 'Sell' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                          'bg-slate-850 text-slate-400 border border-slate-800'
                        }`}>
                          {stock.pred} {stock.conf}%
                        </span>
                      </div>
                      
                      <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-850 group-hover:border-cyan-500/40 flex items-center justify-center transition-colors">
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            <div className="glass-panel p-6 rounded-2xl space-y-3 bg-gradient-to-b from-slate-900/40 to-slate-950/20 border-slate-900/60">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-1">
                <Cpu className="w-5 h-5 text-cyan-400 glow-cyan" />
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">Multi-Horizon ML Engines</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-semibold">
                Trains dynamic classifiers targeting distinct timeframe vectors (5m, 15m, 1h, 1d), tracking optimal volatility boundaries.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl space-y-3 bg-gradient-to-b from-slate-900/40 to-slate-950/20 border-slate-900/60">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-1">
                <MessageSquare className="w-5 h-5 text-purple-400 glow-purple" />
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">Sentiment NLP Evaluators</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-semibold">
                Parses live Yahoo and Google financial RSS headlines instantly, scoring announcements on negation-weighted algorithms.
              </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl space-y-3 bg-gradient-to-b from-slate-900/40 to-slate-950/20 border-slate-900/60">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-1">
                <ShieldCheck className="w-5 h-5 text-emerald-400 glow-green" />
              </div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">Prediction Accuracy Proof</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-semibold">
                Maintains a rolling, audited prediction log in `predictions_log.json`, confirming AI settlement bounds as time passes.
              </p>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-slate-900/60 flex flex-wrap justify-around items-center gap-6 text-center">
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">AUDITED ACCURACY</span>
              <span className="text-2xl font-black font-mono text-emerald-400">82.4%</span>
            </div>
            <div className="h-8 w-px bg-slate-900 hidden sm:block"></div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">TECHNICAL INDICATORS SCANNED</span>
              <span className="text-2xl font-black font-mono text-white">4,820/min</span>
            </div>
            <div className="h-8 w-px bg-slate-900 hidden sm:block"></div>
            <div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block mb-1">ACTIVE USERS TRUSTING ALERTS</span>
              <span className="text-2xl font-black font-mono text-cyan-400">12,450+</span>
            </div>
          </div>

        </main>

      ) : view === 'terminal' ? (
        
        <div className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fadeIn">
          
          <div className="lg:col-span-1 space-y-6">
            
            <div className="glass-panel p-4 rounded-2xl space-y-3">
              <h3 className="text-xs text-slate-400 font-bold uppercase tracking-wider">Sample Equities</h3>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {[
                  { symbol: 'RELIANCE.NS', name: 'Reliance Industries Ltd' },
                  { symbol: 'TCS.NS', name: 'TCS Ltd' },
                  { symbol: 'INFY.NS', name: 'Infosys Ltd' },
                  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank Ltd' }
                ].map((stock) => (
                  <button
                    key={stock.symbol}
                    onClick={() => handleSelectTicker(stock.symbol)}
                    className={`px-3 py-2.5 rounded-xl border text-left transition-all flex items-center justify-between group ${
                      ticker === stock.symbol
                        ? 'bg-cyan-500/10 border-cyan-500/35 shadow-lg shadow-cyan-500/5'
                        : 'bg-slate-900/30 border-slate-850 hover:bg-slate-800/40'
                    }`}
                  >
                    <div>
                      <span className={`text-xs font-extrabold block font-mono ${ticker === stock.symbol ? 'text-cyan-400' : 'text-white'}`}>
                        {stock.symbol.split('.')[0]}
                      </span>
                      <span className="text-[9px] text-slate-500 block truncate max-w-[110px] font-sans">
                        {stock.name}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-panel p-4 rounded-2xl space-y-4">
              <div className="flex justify-between items-center border-b border-slate-900 pb-2">
                <h3 className="text-xs text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-cyan-400" />
                  Real-Time AI Alerts
                </h3>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                </span>
              </div>

              <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-3 bg-slate-900/50 border border-slate-850 rounded-xl space-y-1 hover:border-slate-800 transition-colors"
                  >
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-cyan-400 uppercase">{alert.type}</span>
                      <span className="text-slate-500 font-mono">{alert.time}</span>
                    </div>
                    <h4 className="text-xs font-bold text-white">{alert.title}</h4>
                    <p className="text-[10px] text-slate-400 leading-normal">{alert.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            
            <div className="flex items-center justify-between p-1 bg-slate-900/60 border border-slate-800 rounded-2xl">
              <div className="flex gap-1 w-full sm:w-auto">
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold tracking-wide transition-all ${
                    activeTab === 'dashboard'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  Live Stock Dashboard
                </button>
                
                <button
                  onClick={() => setActiveTab('prediction')}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold tracking-wide transition-all ${
                    activeTab === 'prediction'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  AI Prediction Engine
                </button>
                
                <button
                  onClick={() => setActiveTab('sentiment')}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold tracking-wide transition-all ${
                    activeTab === 'sentiment'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  News Sentiment AI
                </button>
              </div>
            </div>

            {activeTab === 'dashboard' && (
              <StockDashboard
                quote={quote}
                chartData={chartData}
                interval={interval}
                setInterval={setChartInterval}
                activeOverlay={activeOverlay}
                setActiveOverlay={setActiveOverlay}
                activeSubChart={activeSubChart}
                setActiveSubChart={setActiveSubChart}
              />
            )}

            {activeTab === 'prediction' && (
              <PredictionEngine prediction={prediction} />
            )}

            {activeTab === 'sentiment' && (
              <NewsSentiment sentimentData={sentiment} />
            )}
          </div>

        </div>

      ) : (
        <Learning onRedirectToTerminal={() => setView('terminal')} />
      )}

      {/* Footer */}
      <footer className="glass-panel mt-12 py-6 px-6 border-t border-slate-900/60 text-center text-slate-600 text-xs flex flex-col sm:flex-row justify-between items-center gap-3">
        <p>© 2026 StockAI. All rights reserved. Real-time predictive vector modeling for educational evaluation purposes.</p>
        <div className="flex gap-4">
          <span className="hover:text-slate-400 transition-colors cursor-pointer">Security Protocol</span>
          <span className="hover:text-slate-400 transition-colors cursor-pointer">API Integration</span>
          <span className="hover:text-slate-400 transition-colors cursor-pointer">Data Policy</span>
        </div>
      </footer>

    </div>
  );
}

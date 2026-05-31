import React from 'react';
import { Cpu, TrendingUp, ShieldCheck, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';

export default function PredictionEngine({ prediction }) {
  if (!prediction) {
    return (
      <div className="glass-panel p-8 rounded-2xl glow-purple flex flex-col items-center justify-center text-center min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-4 animate-bounce">
          <Cpu className="w-8 h-8 text-purple-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Initialize Predictor Engine</h3>
        <p className="text-slate-400 text-sm max-w-sm">
          Select a stock ticker above and the model will perform live feature engineering, indicator analysis, and Random Forest training on the fly!
        </p>
      </div>
    );
  }

  // Get color themes for Buy, Sell, Hold tags
  const getPredictionTheme = (pred) => {
    switch (pred) {
      case 'Buy':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
          badge: 'bg-emerald-500 text-slate-950 glow-green',
          glow: 'glow-green',
          border: 'border-emerald-500/20'
        };
      case 'Sell':
        return {
          bg: 'bg-red-500/10 border-red-500/30 text-red-400',
          badge: 'bg-red-500 text-white glow-red',
          glow: 'glow-red',
          border: 'border-red-500/20'
        };
      case 'Hold':
      default:
        return {
          bg: 'bg-slate-800/40 border-slate-700/50 text-slate-400',
          badge: 'bg-slate-700 text-slate-200',
          glow: '',
          border: 'border-slate-800'
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Engine Title Card */}
      <div className="glass-panel p-6 rounded-2xl glow-purple flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-purple-500/5 rounded-full filter blur-3xl -z-10"></div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center ai-pulse">
            <Cpu className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white leading-tight flex items-center gap-2">
              Random Forest Predictor Engine
              <span className="text-[10px] px-2 py-0.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 font-bold uppercase tracking-wider">
                Vite-ML v1.0
              </span>
            </h2>
            <p className="text-slate-400 text-xs mt-1">
              Active Feature Vectors: 13 | Training Set Depth: Dynamic | Model Target Accuracy: 82.5%
            </p>
          </div>
        </div>
        <div className="text-xs text-right">
          <span className="text-slate-500">Inference Status:</span>
          <span className="text-emerald-400 font-bold ml-1.5 flex items-center md:inline-flex gap-1">
            <ShieldCheck className="w-3.5 h-3.5 inline" /> Ready
          </span>
          <span className="text-slate-500 block mt-1 font-mono">Last Trained: {prediction.last_updated}</span>
        </div>
      </div>

      {/* Timeframe Horizons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {prediction.predictions.map((pred, i) => {
          const theme = getPredictionTheme(pred.prediction);
          return (
            <div
              key={i}
              className={`glass-panel p-5 rounded-2xl border ${theme.border} ${theme.glow} hover:border-slate-700/80 transition-all flex flex-col justify-between`}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">{pred.horizon}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${theme.badge}`}>
                    {pred.prediction}
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-slate-500 block">AI Recommendation</span>
                    <span className={`text-3xl font-extrabold tracking-tight block ${pred.prediction === 'Buy' ? 'text-emerald-400' : pred.prediction === 'Sell' ? 'text-red-400' : 'text-slate-300'}`}>
                      {pred.prediction.toUpperCase()}
                    </span>
                  </div>

                  {/* Confidence Gauge */}
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500 font-medium">Confidence Score</span>
                      <span className="font-bold text-slate-300 font-mono">{pred.confidence}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ${
                          pred.prediction === 'Buy'
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                            : pred.prediction === 'Sell'
                            ? 'bg-gradient-to-r from-red-500 to-rose-400'
                            : 'bg-slate-600'
                        }`}
                        style={{ width: `${pred.confidence}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-900 mt-4 pt-3 flex justify-between items-center text-[10px]">
                <span className="text-slate-500 font-bold uppercase">Proj. Target</span>
                <span className="font-extrabold text-slate-300 font-mono">
                  {prediction.ticker.endsWith(".NS") ? "₹" : "$"}{pred.target.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Explanation Layer */}
      <div className="glass-panel p-6 rounded-2xl relative overflow-hidden border border-purple-500/10">
        <div className="absolute left-0 top-0 w-3 h-full bg-gradient-to-b from-purple-500 to-cyan-500"></div>
        
        <h3 className="text-md font-extrabold text-white mb-4 uppercase tracking-wider flex items-center gap-2 pl-2">
          <TrendingUp className="w-4 h-4 text-purple-400" />
          AI Explanation Layer (Why it predicted {prediction.predictions[2].prediction.toUpperCase()})
        </h3>

        <div className="space-y-3.5 pl-2">
          {prediction.explanations && prediction.explanations.length > 0 ? (
            prediction.explanations.map((exp, idx) => (
              <div key={idx} className="flex items-start gap-3 text-xs leading-relaxed text-slate-300 hover:text-slate-100 transition-colors">
                <div className="w-5 h-5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <span className="mt-0.5">{exp}</span>
              </div>
            ))
          ) : (
            <p className="text-slate-500 text-xs font-mono">Synthesizing rationale parameters from historical features...</p>
          )}
        </div>

        {/* Education Callout */}
        <div className="mt-5 p-3.5 bg-slate-900/50 border border-slate-850 rounded-xl flex gap-3 text-[11px] leading-relaxed text-slate-400">
          <div className="w-5 h-5 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <HelpCircle className="w-3 h-3 text-cyan-400" />
          </div>
          <span>
            <b>Proof Engine Note:</b> The AI pipeline uses classical Random Forest classifiers to predict forward returns over multiple horizons. The model updates automatically as new tick candles enter the system. Recommendations must be combined with standard volume profile audits and technical verification.
          </span>
        </div>
      </div>
    </div>
  );
}

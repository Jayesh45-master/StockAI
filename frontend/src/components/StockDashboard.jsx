import React, { useState, useEffect } from 'react';
import Chart from 'react-apexcharts';
import { Eye, EyeOff, BarChart2, TrendingUp, ShieldAlert, Layers } from 'lucide-react';

export default function StockDashboard({ quote, chartData, interval, setInterval, activeOverlay, setActiveOverlay, activeSubChart, setActiveSubChart }) {
  const [showTVWidget, setShowTVWidget] = useState(false);

  // Clean symbol for TradingView (e.g., RELIANCE.NS -> NSE:RELIANCE, AAPL -> NASDAQ:AAPL)
  const getTVSymbol = (symbol) => {
    if (!symbol) return "NSE:RELIANCE";
    if (symbol.endsWith(".NS")) {
      return `NSE:${symbol.split('.')[0]}`;
    }
    // US Stock default
    return `NASDAQ:${symbol}`;
  };

  // Prepare Series for the Main Chart
  const getMainChartSeries = () => {
    if (!chartData || chartData.length === 0) return [];

    const candleSeries = {
      name: 'Price',
      type: 'candlestick',
      data: chartData.map(d => ({
        x: new Date(d.time),
        y: [d.open, d.high, d.low, d.close]
      }))
    };

    const series = [candleSeries];

    if (activeOverlay === 'ema') {
      series.push({
        name: 'EMA 9',
        type: 'line',
        data: chartData.map(d => ({ x: new Date(d.time), y: d.ema_9 }))
      });
      series.push({
        name: 'EMA 21',
        type: 'line',
        data: chartData.map(d => ({ x: new Date(d.time), y: d.ema_21 }))
      });
    } else if (activeOverlay === 'sma') {
      series.push({
        name: 'SMA 20',
        type: 'line',
        data: chartData.map(d => ({ x: new Date(d.time), y: d.sma_20 }))
      });
      series.push({
        name: 'SMA 50',
        type: 'line',
        data: chartData.map(d => ({ x: new Date(d.time), y: d.sma_50 }))
      });
    } else if (activeOverlay === 'bb') {
      series.push({
        name: 'BB Upper',
        type: 'line',
        data: chartData.map(d => ({ x: new Date(d.time), y: d.bb_upper }))
      });
      series.push({
        name: 'BB Middle',
        type: 'line',
        data: chartData.map(d => ({ x: new Date(d.time), y: d.bb_middle }))
      });
      series.push({
        name: 'BB Lower',
        type: 'line',
        data: chartData.map(d => ({ x: new Date(d.time), y: d.bb_lower }))
      });
    }

    return series;
  };

  // Prepare Series for Sub-chart (Volume, RSI, MACD)
  const getSubChartSeries = () => {
    if (!chartData || chartData.length === 0) return [];

    if (activeSubChart === 'volume') {
      return [{
        name: 'Volume',
        data: chartData.map(d => ({ x: new Date(d.time), y: d.volume }))
      }];
    } else if (activeSubChart === 'rsi') {
      return [{
        name: 'RSI (14)',
        data: chartData.map(d => ({ x: new Date(d.time), y: d.rsi_14 }))
      }];
    } else if (activeSubChart === 'macd') {
      return [
        {
          name: 'MACD Line',
          data: chartData.map(d => ({ x: new Date(d.time), y: d.macd_line }))
        },
        {
          name: 'Signal Line',
          data: chartData.map(d => ({ x: new Date(d.time), y: d.macd_signal }))
        },
        {
          name: 'Histogram',
          data: chartData.map(d => ({ x: new Date(d.time), y: d.macd_hist }))
        }
      ];
    }
    return [];
  };

  // Main Chart Options
  const mainChartOptions = {
    chart: {
      type: 'candlestick',
      height: 380,
      id: 'main-candle',
      background: 'transparent',
      toolbar: { show: true, tools: { download: false } },
      foreColor: '#94a3b8',
      zoom: { autoScaleYaxis: true }
    },
    grid: {
      borderColor: 'rgba(255,255,255,0.05)',
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } }
    },
    stroke: {
      width: activeOverlay === 'none' ? [1] : [1, 2, 2, 2],
      curve: 'smooth'
    },
    colors: ['#10b981', '#06b6d4', '#a855f7', '#f43f5e', '#e2e8f0', '#94a3b8'],
    xaxis: {
      type: 'datetime',
      axisBorder: { show: false },
      axisTicks: { color: 'rgba(255,255,255,0.1)' }
    },
    yaxis: {
      tooltip: { show: true },
      labels: {
        formatter: (val) => val.toFixed(2)
      }
    },
    tooltip: {
      theme: 'dark',
      shared: true,
      custom: function({ seriesIndex, dataPointIndex, w }) {
        const o = w.globals.seriesCandleO[0][dataPointIndex];
        const h = w.globals.seriesCandleH[0][dataPointIndex];
        const l = w.globals.seriesCandleL[0][dataPointIndex];
        const c = w.globals.seriesCandleC[0][dataPointIndex];
        const date = new Date(w.globals.seriesX[0][dataPointIndex]).toLocaleString();
        
        let overlays = '';
        if (activeOverlay === 'ema') {
          const ema9 = w.globals.series[1][dataPointIndex];
          const ema21 = w.globals.series[2][dataPointIndex];
          overlays = `
            <div class="text-cyan-400">EMA(9): <b>${ema9?.toFixed(2)}</b></div>
            <div class="text-purple-400">EMA(21): <b>${ema21?.toFixed(2)}</b></div>
          `;
        } else if (activeOverlay === 'sma') {
          const sma20 = w.globals.series[1][dataPointIndex];
          const sma50 = w.globals.series[2][dataPointIndex];
          overlays = `
            <div class="text-cyan-400">SMA(20): <b>${sma20?.toFixed(2)}</b></div>
            <div class="text-purple-400">SMA(50): <b>${sma50?.toFixed(2)}</b></div>
          `;
        } else if (activeOverlay === 'bb') {
          const bbu = w.globals.series[1][dataPointIndex];
          const bbm = w.globals.series[2][dataPointIndex];
          const bbl = w.globals.series[3][dataPointIndex];
          overlays = `
            <div class="text-rose-400">BB Upper: <b>${bbu?.toFixed(2)}</b></div>
            <div class="text-slate-300">BB Middle: <b>${bbm?.toFixed(2)}</b></div>
            <div class="text-emerald-400">BB Lower: <b>${bbl?.toFixed(2)}</b></div>
          `;
        }

        return `
          <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg shadow-xl text-xs space-y-1 text-slate-200 leading-relaxed font-sans">
            <div class="font-semibold text-slate-400 mb-1">${date}</div>
            <div class="grid grid-cols-2 gap-x-3 gap-y-0.5">
              <div>Open: <span class="text-white">${o.toFixed(2)}</span></div>
              <div>High: <span class="text-white">${h.toFixed(2)}</span></div>
              <div>Low: <span class="text-white">${l.toFixed(2)}</span></div>
              <div>Close: <span class="text-emerald-400">${c.toFixed(2)}</span></div>
            </div>
            ${overlays ? '<hr class="border-slate-800 my-1"/>' + overlays : ''}
          </div>
        `;
      }
    },
    plotOptions: {
      candlestick: {
        colors: {
          upward: '#10b981',
          downward: '#ef4444'
        },
        wick: { useFillColor: true }
      }
    }
  };

  // Sub-Chart Options
  const subChartOptions = {
    chart: {
      type: activeSubChart === 'volume' ? 'bar' : 'line',
      height: 160,
      background: 'transparent',
      toolbar: { show: false },
      foreColor: '#94a3b8'
    },
    grid: {
      borderColor: 'rgba(255,255,255,0.05)',
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } }
    },
    colors: activeSubChart === 'rsi' ? ['#06b6d4'] : activeSubChart === 'macd' ? ['#38bdf8', '#fb7185', '#10b981'] : ['#a855f7'],
    stroke: {
      width: activeSubChart === 'volume' ? 0 : [2, 2, 1],
      curve: 'smooth'
    },
    xaxis: {
      type: 'datetime',
      axisBorder: { show: false },
      labels: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        formatter: (val) => {
          if (activeSubChart === 'volume') {
            if (val >= 1e6) return `${(val/1e6).toFixed(1)}M`;
            if (val >= 1e3) return `${(val/1e3).toFixed(0)}K`;
            return val;
          }
          return val.toFixed(1);
        }
      }
    },
    tooltip: { theme: 'dark' },
    plotOptions: activeSubChart === 'volume' ? {
      bar: {
        columnWidth: '80%',
        colors: {
          ranges: [{ from: 0, to: 1e12, color: 'rgba(168, 85, 247, 0.45)' }]
        }
      }
    } : {}
  };

  // Handle drawing static lines for RSI thresholds
  if (activeSubChart === 'rsi') {
    subChartOptions.yaxis.min = 0;
    subChartOptions.yaxis.max = 100;
    subChartOptions.annotations = {
      yaxis: [
        { y: 70, borderColor: '#ef4444', label: { text: 'Overbought (70)', style: { color: '#ef4444', background: '#0f172a' } } },
        { y: 30, borderColor: '#10b981', label: { text: 'Oversold (30)', style: { color: '#10b981', background: '#0f172a' } } }
      ]
    };
  }

  return (
    <div className="space-y-6">
      {/* 1. Live Price Banner */}
      <div className="glass-panel p-6 rounded-2xl glow-cyan flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {quote ? (
          <>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-extrabold tracking-tight text-white mb-0 mt-0 py-0 leading-none">
                  {quote.symbol}
                </h1>
                <span className="text-xs px-2 py-0.5 rounded border border-slate-700 bg-slate-800 text-slate-400 font-medium font-mono">
                  {quote.symbol.endsWith(".NS") ? "NSE" : "NASDAQ"}
                </span>
              </div>
              <p className="text-slate-400 text-sm mt-1 flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4 text-cyan-400" />
                Live Intraday Analytics Feed
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-6 md:gap-12">
              <div className="space-y-0.5">
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Last Price</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold font-mono tracking-tight text-white">
                    {quote.symbol.endsWith(".NS") ? "₹" : "$"}{quote.current_price.toLocaleString()}
                  </span>
                  <span className={`text-sm font-bold flex items-center ${quote.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                    {quote.change >= 0 ? '+' : ''}{quote.change.toFixed(2)} ({quote.change_pct >= 0 ? '+' : ''}{quote.change_pct.toFixed(2)}%)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-xs">
                <div>
                  <span className="text-slate-500 font-medium block">24h High</span>
                  <span className="font-semibold text-slate-200 font-mono">{quote.symbol.endsWith(".NS") ? "₹" : "$"}{quote.day_high.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">24h Low</span>
                  <span className="font-semibold text-slate-200 font-mono">{quote.symbol.endsWith(".NS") ? "₹" : "$"}{quote.day_low.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Volume</span>
                  <span className="font-semibold text-slate-200 font-mono">{quote.volume}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Market Cap</span>
                  <span className="font-semibold text-slate-200 font-mono">{quote.market_cap}</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="animate-pulse flex space-x-4 w-full">
            <div className="flex-1 space-y-4 py-1">
              <div className="h-6 bg-slate-800 rounded w-1/4"></div>
              <div className="space-y-2">
                <div className="h-10 bg-slate-800 rounded"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Controls & Chart Panels */}
      <div className="glass-panel p-6 rounded-2xl relative">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
          {/* Chart View Toggles */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setInterval('5m')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                interval === '5m'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25'
                  : 'bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Intraday (5M)
            </button>
            <button
              onClick={() => setInterval('1d')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                interval === '1d'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25'
                  : 'bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Daily (1D)
            </button>
          </div>

          {/* Interactive Toggle for TradingView Widget */}
          <button
            onClick={() => setShowTVWidget(!showTVWidget)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-850 hover:bg-slate-800 text-cyan-400 border border-cyan-500/20 hover:border-cyan-500/40 transition-all"
          >
            {showTVWidget ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                Custom Indicators
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                Live TradingView
              </>
            )}
          </button>
        </div>

        {/* Display Panel */}
        {showTVWidget ? (
          <div className="w-full h-[520px] rounded-xl overflow-hidden bg-[#0d1326] border border-slate-800">
            <iframe
              title="TradingView Live Widget"
              src={`https://s.tradingview.com/widgetembed/?frameElementId=tradingview_chart&symbol=${getTVSymbol(quote?.symbol)}&interval=${interval === '5m' ? '5' : 'D'}&theme=dark&style=1&timezone=Asia%2FKolkata&studies=%5B%5D&referrer=https%3A%2F%2Flocalhost%3A5173`}
              className="w-full h-full border-none"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Technical Indicators Overlay Selector */}
            <div className="flex flex-wrap items-center gap-3 bg-slate-900/60 p-3 border border-slate-800 rounded-xl">
              <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5 mr-2">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                Overlays:
              </span>
              {[
                { id: 'none', label: 'None' },
                { id: 'ema', label: 'EMA (9, 21)' },
                { id: 'sma', label: 'SMA (20, 50)' },
                { id: 'bb', label: 'Bollinger Bands' }
              ].map(overlay => (
                <button
                  key={overlay.id}
                  onClick={() => setActiveOverlay(overlay.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                    activeOverlay === overlay.id
                      ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-300'
                      : 'bg-transparent border border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {overlay.label}
                </button>
              ))}
            </div>

            {/* Main Candlestick Chart */}
            <div className="bg-slate-900/20 p-2 border border-slate-800/40 rounded-xl">
              {chartData && chartData.length > 0 ? (
                <Chart
                  options={mainChartOptions}
                  series={getMainChartSeries()}
                  type="candlestick"
                  height={340}
                />
              ) : (
                <div className="h-[340px] flex items-center justify-center text-slate-500 text-xs font-mono">
                  Synthesizing and loading candlestick market metrics...
                </div>
              )}
            </div>

            {/* Sub-Charts Section */}
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <div className="flex flex-wrap items-center gap-3 bg-slate-900/60 p-3 border border-slate-800 rounded-xl">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1.5 mr-2">
                  <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
                  Sub-Charts:
                </span>
                {[
                  { id: 'volume', label: 'Volume' },
                  { id: 'rsi', label: 'RSI (14)' },
                  { id: 'macd', label: 'MACD (12, 26, 9)' }
                ].map(sub => (
                  <button
                    key={sub.id}
                    onClick={() => setActiveSubChart(sub.id)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                      activeSubChart === sub.id
                        ? 'bg-purple-500/10 border border-purple-500/30 text-purple-300'
                        : 'bg-transparent border border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              <div className="bg-slate-900/20 p-2 border border-slate-800/40 rounded-xl">
                {chartData && chartData.length > 0 ? (
                  <Chart
                    options={subChartOptions}
                    series={getSubChartSeries()}
                    type={activeSubChart === 'volume' ? 'bar' : 'line'}
                    height={150}
                  />
                ) : (
                  <div className="h-[150px] flex items-center justify-center text-slate-500 text-xs font-mono">
                    Synthesizing and loading sub-chart indicator vectors...
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import { MessageSquare, TrendingUp, TrendingDown, HelpCircle, ExternalLink, Calendar } from 'lucide-react';

export default function NewsSentiment({ sentimentData }) {
  if (!sentimentData) {
    return (
      <div className="glass-panel p-8 rounded-2xl glow-cyan flex flex-col items-center justify-center text-center min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4 animate-pulse">
          <MessageSquare className="w-8 h-8 text-cyan-400" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">NLP Sentiment Analysis</h3>
        <p className="text-slate-400 text-sm max-w-sm">
          Awaiting NLP corporate headline parsing. Choose a ticker to search global media channels, RSS financial feeds, and announcements.
        </p>
      </div>
    );
  }

  const { summary, news } = sentimentData;

  const getSentimentLabelTheme = (label) => {
    switch (label) {
      case 'Bullish':
      case 'Positive':
        return {
          text: 'text-emerald-400',
          bg: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
          bar: 'bg-emerald-500',
          dot: 'bg-emerald-500 shadow-[0_0_10px_#10b981]'
        };
      case 'Bearish':
      case 'Negative':
        return {
          text: 'text-red-400',
          bg: 'bg-red-500/15 text-red-400 border border-red-500/30',
          bar: 'bg-red-500',
          dot: 'bg-red-500 shadow-[0_0_10px_#f43f5e]'
        };
      case 'Neutral':
      default:
        return {
          text: 'text-slate-400',
          bg: 'bg-slate-800 text-slate-300 border border-slate-700/60',
          bar: 'bg-slate-500',
          dot: 'bg-slate-500'
        };
    }
  };

  const summaryTheme = getSentimentLabelTheme(summary.label);

  return (
    <div className="space-y-6">
      {/* Aggregated Sentiment Score Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Overall classification gauge */}
        <div className="glass-panel p-6 rounded-2xl glow-cyan md:col-span-1 flex flex-col justify-between">
          <div>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block mb-1">AGGREGATED SENTIMENT</span>
            <h3 className="text-sm font-semibold text-slate-400">NLP Market Sentiment</h3>
          </div>

          <div className="my-6 text-center">
            <span className="text-slate-500 text-xs block mb-1 font-semibold uppercase tracking-wider">INDEX LABEL</span>
            <span className={`text-4xl font-extrabold tracking-tight ${summaryTheme.text} block`}>
              {summary.label.toUpperCase()}
            </span>
            <div className="flex justify-center items-center gap-1.5 mt-2">
              <span className={`w-2.5 h-2.5 rounded-full ${summaryTheme.dot}`}></span>
              <span className="text-xs font-semibold text-slate-400">Score: {summary.score.toFixed(2)}</span>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-mono text-center border-t border-slate-900 pt-3">
            Scaled from -1.0 (Bearish) to +1.0 (Bullish)
          </div>
        </div>

        {/* Sentiment percentage bars */}
        <div className="glass-panel p-6 rounded-2xl md:col-span-2 flex flex-col justify-between">
          <div>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block mb-1">PROBABILITIES</span>
            <h3 className="text-sm font-semibold text-slate-400">Media Breakdown Metrics</h3>
          </div>

          <div className="space-y-4 my-4">
            {/* Positive */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-emerald-400 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" /> Positive Coverage
                </span>
                <span className="font-mono text-slate-300">{summary.positive_pct}%</span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${summary.positive_pct}%` }}></div>
              </div>
            </div>

            {/* Neutral */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" /> Neutral Coverage
                </span>
                <span className="font-mono text-slate-300">{summary.neutral_pct}%</span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-slate-600 rounded-full" style={{ width: `${summary.neutral_pct}%` }}></div>
              </div>
            </div>

            {/* Negative */}
            <div>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-red-400 flex items-center gap-1.5">
                  <TrendingDown className="w-3.5 h-3.5" /> Negative Coverage
                </span>
                <span className="font-mono text-slate-300">{summary.negative_pct}%</span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full" style={{ width: `${summary.negative_pct}%` }}></div>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-mono leading-relaxed mt-2 border-t border-slate-900 pt-3">
            NLP parses headlines on standard stock RSS feeds, tracking core regulatory disclosures and earnings surprises.
          </div>
        </div>
      </div>

      {/* News Headlines List */}
      <div className="space-y-4">
        <h3 className="text-xs text-slate-400 font-bold uppercase tracking-wider flex items-center gap-2 mb-2">
          <MessageSquare className="w-4 h-4 text-cyan-400" />
          Parsed Headlines Feed
        </h3>

        <div className="space-y-3.5">
          {news && news.length > 0 ? (
            news.map((item, idx) => {
              const itemTheme = getSentimentLabelTheme(item.sentiment);
              return (
                <div
                  key={idx}
                  className="glass-panel p-5 rounded-2xl glass-card transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${itemTheme.bg}`}>
                        {item.sentiment}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-600" />
                        {item.pubDate ? item.pubDate.split(' ').slice(0, 4).join(' ') : 'Today'}
                      </span>
                    </div>

                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-bold text-white hover:text-cyan-400 transition-colors inline-flex items-center gap-1.5 leading-snug group"
                    >
                      {item.title}
                      <ExternalLink className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-500 transition-colors flex-shrink-0" />
                    </a>

                    <p className="text-slate-400 text-xs leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="text-right flex-shrink-0 flex items-center md:flex-col justify-between md:justify-center border-t md:border-t-0 border-slate-900 pt-2.5 md:pt-0">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">SCORE</span>
                    <span className={`text-lg font-extrabold font-mono ${itemTheme.text}`}>
                      {item.score >= 0 ? '+' : ''}{item.score.toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="glass-panel p-8 rounded-2xl text-center text-slate-500 text-xs font-mono">
              Analyzing and vectorizing financial media feeds...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

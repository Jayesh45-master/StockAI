import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  PlayCircle, 
  GraduationCap, 
  ArrowRight, 
  Award, 
  Trophy, 
  HelpCircle, 
  RefreshCw, 
  Play, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  Star,
  Zap,
  Lock,
  Tv
} from 'lucide-react';

const ALL_QUIZ_QUESTIONS = [
  {
    question: "What does the term 'P/E Ratio' stand for and represent?",
    options: [
      "Price to Earnings; how much investors pay for each unit of earning",
      "Profit to Equity; the total net income divided by shareholders' equity",
      "Portfolio to Expense; the fee charged by asset management firms",
      "Percent of Equity; the proportion of stock ownership in a company"
    ],
    answer: 0,
    explanation: "The Price-to-Earnings (P/E) ratio is a key valuation metric calculated by dividing the current share price by the earnings per share (EPS). It tells you how much the market is willing to pay today for a share based on its past or future earnings."
  },
  {
    question: "At what RSI (Relative Strength Index) value is a stock generally considered 'overbought'?",
    options: [
      "Below 30",
      "Above 50",
      "Above 70",
      "Exactly 100"
    ],
    answer: 2,
    explanation: "An RSI value above 70 indicates that a security is becoming overbought or overvalued and may be primed for a trend reversal or corrective price pullbacks. Conversely, below 30 is typically considered oversold."
  },
  {
    question: "What is a 'Dividend' in stock market investing?",
    options: [
      "A penalty fee paid by companies when stock prices fall",
      "A portion of a company's earnings distributed directly to its shareholders",
      "The process of splitting one stock share into multiple shares",
      "The tax levied on intraday profit margins"
    ],
    answer: 1,
    explanation: "Dividends are payments made by a corporation to its shareholders, usually distributed from the company's net profits as a reward for investing in their stock."
  },
  {
    question: "Which pattern is considered a bullish reversal indicator in technical analysis charts?",
    options: [
      "Double Top",
      "Head and Shoulders",
      "Bear Flag",
      "Inverse Head and Shoulders"
    ],
    answer: 3,
    explanation: "An 'Inverse Head and Shoulders' pattern is a classic chart formation that signals a bullish reversal of a downtrend, representing shifting momentum from sellers to buyers."
  },
  {
    question: "What is 'Market Capitalization' (Market Cap)?",
    options: [
      "The physical address of the company's main headquarters",
      "The total value of a company's outstanding shares of stock",
      "The maximum amount of debt a company is allowed to take on",
      "The average volume of shares traded daily"
    ],
    answer: 1,
    explanation: "Market capitalization represents the total market value of a company's outstanding shares. It is calculated by multiplying a company's total outstanding shares by the current share price."
  },
  {
    question: "In technical analysis, what do the upper and lower Bollinger Bands represent?",
    options: [
      "The absolute highest and lowest prices a stock can trade at during a fiscal year",
      "Standard deviations of price volatility around a simple moving average",
      "The transaction fees charged by different stock broker networks",
      "Support and resistance levels calculated purely from annual dividend yields"
    ],
    answer: 1,
    explanation: "Bollinger Bands consist of a middle band (SMA) and two outer bands that represent standard deviations of price volatility. Over 95% of price action typically falls within these bands, making breakouts significant technical alerts."
  },
  {
    question: "What happens during a stock split?",
    options: [
      "The company divides into two separate publicly traded businesses",
      "Existing shares increase while share price decreases proportionally, keeping total value equal",
      "The stock exchange halts all buying and selling of the security",
      "The company buys back all outstanding shares from public investors"
    ],
    answer: 1,
    explanation: "A stock split increases the number of shares in a company while lowering the share price proportionally. The market cap and the overall value of each investor's holding remain exactly the same."
  },
  {
    question: "What is 'Short Selling' in equity markets?",
    options: [
      "Selling shares that you own within less than 5 minutes of purchasing them",
      "Borrowing shares to sell them now, hoping to buy them back cheaper later",
      "Purchasing small fractional quantities of high-priced international stocks",
      "Exiting the market completely and converting all assets to cash reserves"
    ],
    answer: 1,
    explanation: "Short selling is an advanced strategy where an investor borrows shares of a stock and sells them on the open market, planning to buy them back later at a lower price (covering) to return them, pocketing the difference as profit."
  }
];

const VIDEOS_DATA = [
  {
    id: "v1",
    title: "Stock Markets 101: Basics of Investing",
    duration: "12:45",
    level: "Beginner",
    category: "Fundamentals",
    description: "Understand shares, exchanges, brokers, and how the global market operates.",
    views: "14.2K views"
  },
  {
    id: "v2",
    title: "Mastering Charts: SMA, EMA & RSI Indicators",
    duration: "18:20",
    level: "Intermediate",
    category: "Technical Analysis",
    description: "Learn how to overlay momentum and trend-following technical metrics on stock charts.",
    views: "8.9K views"
  },
  {
    id: "v3",
    title: "AI-Driven Trading: Machine Learning Horizons",
    duration: "24:15",
    level: "Advanced",
    category: "Predictive Analytics",
    description: "Explore how predictive Random Forest classifiers evaluate multi-horizon trades.",
    views: "5.4K views"
  }
];

export default function Learning({ onRedirectToTerminal }) {
  const [activeTab, setActiveTab] = useState('path'); // 'path', 'quiz', 'videos'

  // Quiz States
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);

  // Video Newsletter state
  const [emailSubscribed, setEmailSubscribed] = useState(false);
  const [emailInput, setEmailInput] = useState('');

  // Shuffle and set questions on mount or quiz reset
  const initQuiz = () => {
    const shuffled = [...ALL_QUIZ_QUESTIONS]
      .sort(() => 0.5 - Math.random())
      .slice(0, 5); // Pick 5 random questions
    setQuizQuestions(shuffled);
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setShowResults(false);
  };

  useEffect(() => {
    initQuiz();
  }, []);

  const handleSelectOption = (index) => {
    if (isAnswered) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswered) return;
    
    const isCorrect = selectedOption === quizQuestions[currentQuestionIndex].answer;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    setIsAnswered(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResults(true);
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setEmailSubscribed(true);
      setEmailInput('');
      setTimeout(() => setEmailSubscribed(false), 5000);
    }
  };

  // Compute Badge based on Quiz score
  const getBadgeDetails = () => {
    const pct = (score / quizQuestions.length) * 100;
    if (pct === 100) return { name: "Quant Master", desc: "Perfect score! You understand market systems flawlessly.", color: "text-amber-400 bg-amber-500/10 border-amber-500/25" };
    if (pct >= 80) return { name: "Technical Tactician", desc: "Superb! Excellent understanding of chart signals.", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/25" };
    if (pct >= 60) return { name: "Market Strategist", desc: "Good job! You have solid foundational knowledge.", color: "text-purple-400 bg-purple-500/10 border-purple-500/25" };
    return { name: "Market Apprentice", desc: "Keep practicing! Review our academy roadmap to level up.", color: "text-slate-400 bg-slate-900 border-slate-800" };
  };

  return (
    <div className="flex flex-col gap-8 py-8 px-4 max-w-5xl mx-auto animate-fadeIn select-none">
      
      {/* Decorative Blur Background Elements */}
      <div className="absolute top-40 left-1/3 w-[350px] h-[350px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none -z-10 animate-pulse"></div>
      <div className="absolute bottom-40 right-1/3 w-[350px] h-[350px] rounded-full bg-purple-500/5 blur-[120px] pointer-events-none -z-10 animate-pulse"></div>

      {/* Academy Header */}
      <div className="glass-panel p-8 rounded-3xl text-center space-y-4 bg-gradient-to-br from-slate-900/60 via-[#0c1328]/40 to-slate-950/80 border-slate-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-500/10 to-transparent blur-2xl rounded-full"></div>
        <div className="flex justify-center mb-1">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/10 to-purple-500/10 border border-cyan-500/20 flex items-center justify-center shadow-lg shadow-cyan-500/5">
            <GraduationCap className="w-6 h-6 text-cyan-400 glow-cyan animate-bounce" />
          </div>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
          Stock Market <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent font-extrabold">Learning Academy</span>
        </h1>
        <p className="text-slate-400 text-sm max-w-2xl mx-auto font-semibold leading-relaxed">
          Master equity trading, predictive algorithms, technical metrics, and NLP sentiment indicators step-by-step. Validate your skills using interactive tools.
        </p>

        {/* Tab Switcher */}
        <div className="flex items-center justify-center p-1 bg-slate-950/60 border border-slate-850 rounded-2xl max-w-md mx-auto mt-6">
          {[
            { id: 'path', label: 'Academy Roadmap', icon: GraduationCap },
            { id: 'quiz', label: 'Interactive Quizzes', icon: BookOpen },
            { id: 'videos', label: 'Video Lessons', icon: Tv }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === 'quiz' && showResults) initQuiz(); // reset quiz if they click back
                }}
                className={`flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-black shadow-md shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* RENDER ACTIVE TAB */}

      {/* TAB 1: ACADEMY ROADMAP */}
      {activeTab === 'path' && (
        <div className="space-y-6 animate-fadeIn">
          
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Star className="w-5 h-5 text-cyan-400 fill-cyan-400/20" />
                Step-by-Step Curriculum
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">Explore each conceptual phase leading to predictive AI strategy.</p>
            </div>
            <span className="text-[10px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Level: Apprentice to Pro
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Step 1 */}
            <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-cyan-500 hover:border-l-cyan-400 transition-all bg-slate-900/10 space-y-3 relative group hover:scale-[1.005]">
              <div className="absolute top-4 right-4 text-3xl font-black font-mono text-cyan-500/10 group-hover:text-cyan-500/20 transition-colors">01</div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 font-black uppercase tracking-wider">Phase 1</span>
              <h3 className="text-sm font-extrabold text-white">Equity & Brokerage Fundamentals</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-semibold">
                Understand the core plumbing of finance. Learn how shares represent fractional ownership, how exchanges (NSE, BSE, NYSE) match buyers and sellers, and how order books settle trades.
              </p>
              <div className="flex gap-2 pt-1.5">
                <span className="text-[10px] text-slate-500 font-mono">⏱️ 2 hours</span>
                <span className="text-[10px] text-slate-500 font-mono">•</span>
                <span className="text-[10px] text-slate-500 font-mono">🏆 Beginner Badge</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-purple-500 hover:border-l-purple-400 transition-all bg-slate-900/10 space-y-3 relative group hover:scale-[1.005]">
              <div className="absolute top-4 right-4 text-3xl font-black font-mono text-purple-500/10 group-hover:text-purple-500/20 transition-colors">02</div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/25 text-purple-400 font-black uppercase tracking-wider">Phase 2</span>
              <h3 className="text-sm font-extrabold text-white">Technical Analysis Chart Overlays</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-semibold">
                Dive deep into standard deviation vectors. Master exponential moving average (EMA) filters, relative strength momentum (RSI bounds), volume spikes, MACD golden crossovers, and Bollinger breakouts.
              </p>
              <div className="flex gap-2 pt-1.5">
                <span className="text-[10px] text-slate-500 font-mono">⏱️ 4 hours</span>
                <span className="text-[10px] text-slate-500 font-mono">•</span>
                <span className="text-[10px] text-slate-500 font-mono">🏆 Chart Tactician</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-emerald-500 hover:border-l-emerald-400 transition-all bg-slate-900/10 space-y-3 relative group hover:scale-[1.005]">
              <div className="absolute top-4 right-4 text-3xl font-black font-mono text-emerald-500/10 group-hover:text-emerald-500/20 transition-colors">03</div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-black uppercase tracking-wider">Phase 3</span>
              <h3 className="text-sm font-extrabold text-white">Sentiment NLP Scoring</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-semibold">
                Merge linguistic signals with prices. Learn how Natural Language Processing models parse RSS headlines, weight negations (e.g. "not expected to crash"), and generate real-time confidence averages.
              </p>
              <div className="flex gap-2 pt-1.5">
                <span className="text-[10px] text-slate-500 font-mono">⏱️ 3 hours</span>
                <span className="text-[10px] text-slate-500 font-mono">•</span>
                <span className="text-[10px] text-slate-500 font-mono">🏆 Sentiment Alchemist</span>
              </div>
            </div>

            {/* Step 4 */}
            <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-pink-500 hover:border-l-pink-400 transition-all bg-slate-900/10 space-y-3 relative group hover:scale-[1.005]">
              <div className="absolute top-4 right-4 text-3xl font-black font-mono text-pink-500/10 group-hover:text-pink-500/20 transition-colors">04</div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-pink-500/10 border border-pink-500/25 text-pink-400 font-black uppercase tracking-wider">Phase 4</span>
              <h3 className="text-sm font-extrabold text-white">Predictive AI Classifiers</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-semibold">
                Harness machine learning power. Train Random Forest ensemble classifiers on multi-horizon historical blocks (5m, 15m, 1h, 1d) to map future directional likelihoods and support boundaries.
              </p>
              <div className="flex gap-2 pt-1.5">
                <span className="text-[10px] text-slate-500 font-mono">⏱️ 5 hours</span>
                <span className="text-[10px] text-slate-500 font-mono">•</span>
                <span className="text-[10px] text-slate-500 font-mono">🏆 Quant Commander</span>
              </div>
            </div>

          </div>

          {/* Direct Terminal Redirect Card */}
          <div className="glass-panel p-6 rounded-2xl bg-gradient-to-r from-cyan-500/5 to-purple-500/5 border-slate-900 flex flex-col md:flex-row justify-between items-center gap-6 mt-8">
            <div className="space-y-1 text-center md:text-left">
              <h3 className="text-sm font-extrabold text-white flex items-center justify-center md:justify-start gap-1.5">
                <Zap className="w-4 h-4 text-cyan-400 fill-cyan-400/20 animate-pulse" />
                Ready to Apply Your Curriculum?
              </h3>
              <p className="text-slate-400 text-xs font-semibold max-w-xl">
                Our active AI Prediction Terminal allows you to load live historical stock ticker series, run dynamic indicator overlays, and generate ML outputs in real-time.
              </p>
            </div>
            
            <button
              onClick={onRedirectToTerminal}
              className="w-full md:w-auto px-5 py-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-cyan-400 hover:text-white font-black text-xs tracking-wide transition-all duration-300 flex items-center justify-center gap-2 group shadow-inner"
            >
              Access Predictive Terminal
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

        </div>
      )}

      {/* TAB 2: INTERACTIVE QUIZ ENGINE */}
      {activeTab === 'quiz' && (
        <div className="space-y-6 animate-fadeIn">
          
          {quizQuestions.length > 0 && !showResults ? (
            <div className="max-w-2xl mx-auto space-y-6">
              
              {/* Question Tracker & Score */}
              <div className="flex justify-between items-center">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                  Question <span className="text-white font-mono">{currentQuestionIndex + 1}</span> of <span className="font-mono">{quizQuestions.length}</span>
                </span>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">
                  Current Score: <span className="text-cyan-400 font-mono">{score}</span>
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-500"
                  style={{ width: `${((currentQuestionIndex + 1) / quizQuestions.length) * 100}%` }}
                ></div>
              </div>

              {/* Question Panel */}
              <div className="glass-panel p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-[#0c1328]/30 to-slate-950/40 border-slate-900 space-y-6">
                <h3 className="text-base sm:text-lg font-black text-white leading-normal flex items-start gap-2.5">
                  <HelpCircle className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                  {quizQuestions[currentQuestionIndex].question}
                </h3>

                {/* Options Grid */}
                <div className="grid grid-cols-1 gap-3">
                  {quizQuestions[currentQuestionIndex].options.map((option, index) => {
                    const isSelected = selectedOption === index;
                    const isCorrectAnswer = quizQuestions[currentQuestionIndex].answer === index;
                    
                    let cardStyle = "bg-slate-950/30 border-slate-900 hover:bg-slate-900/30 hover:border-slate-800";
                    if (isSelected) {
                      cardStyle = "bg-cyan-500/5 border-cyan-500/40 text-cyan-300 font-extrabold";
                    }
                    if (isAnswered) {
                      if (isCorrectAnswer) {
                        cardStyle = "bg-emerald-500/10 border-emerald-500/40 text-emerald-400 font-extrabold";
                      } else if (isSelected) {
                        cardStyle = "bg-red-500/10 border-red-500/40 text-red-400 font-extrabold";
                      } else {
                        cardStyle = "bg-slate-950/20 border-slate-900/60 opacity-60";
                      }
                    }

                    return (
                      <button
                        key={index}
                        onClick={() => handleSelectOption(index)}
                        disabled={isAnswered}
                        className={`w-full text-left p-4 rounded-xl border text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center justify-between group ${cardStyle}`}
                      >
                        <span className="flex-1 pr-4">{option}</span>
                        <div className="shrink-0 w-5 h-5 rounded-full border border-slate-800 flex items-center justify-center transition-colors group-hover:border-slate-700">
                          {isAnswered && isCorrectAnswer ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : isAnswered && isSelected ? (
                            <XCircle className="w-5 h-5 text-red-400" />
                          ) : (
                            <span className={`w-2.5 h-2.5 rounded-full transition-all ${isSelected ? 'bg-cyan-400' : 'bg-transparent'}`}></span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Block (Post Submission) */}
                {isAnswered && (
                  <div className="p-4 bg-slate-900/60 border border-slate-850 rounded-xl space-y-1.5 animate-fadeIn">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block">AI Explanation</span>
                    <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                      {quizQuestions[currentQuestionIndex].explanation}
                    </p>
                  </div>
                )}

                {/* Control Action Buttons */}
                <div className="flex justify-end pt-3">
                  {!isAnswered ? (
                    <button
                      onClick={handleSubmitAnswer}
                      disabled={selectedOption === null}
                      className={`px-6 py-2.5 rounded-xl font-black text-xs tracking-wider uppercase transition-all select-none ${
                        selectedOption !== null
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 hover:shadow-lg hover:shadow-cyan-500/10 cursor-pointer active:scale-98'
                          : 'bg-slate-900 border border-slate-850 text-slate-600 cursor-not-allowed'
                      }`}
                    >
                      Submit Answer
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="px-6 py-2.5 rounded-xl bg-slate-950 border border-slate-850 hover:border-cyan-500/40 text-cyan-400 hover:text-white font-black text-xs tracking-wider uppercase transition-all cursor-pointer flex items-center gap-1.5 group"
                    >
                      {currentQuestionIndex < quizQuestions.length - 1 ? 'Next Question' : 'View Results'}
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  )}
                </div>

              </div>

            </div>
          ) : (
            
            /* QUIZ RESULTS PAGE */
            <div className="max-w-md mx-auto glass-panel p-8 rounded-3xl text-center space-y-6 bg-gradient-to-b from-[#0c1328]/40 to-slate-950/60 border-slate-900 relative overflow-hidden animate-fadeIn">
              
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-emerald-500"></div>

              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/5 border border-cyan-500/25 flex items-center justify-center shadow-lg shadow-cyan-500/5">
                  <Trophy className="w-8 h-8 text-cyan-400 glow-cyan animate-pulse" />
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">Performance Settled</span>
                <h3 className="text-xl font-black text-white">Quiz Evaluation Completed</h3>
              </div>

              {/* score display */}
              <div className="py-4 border-y border-slate-900/60 space-y-2">
                <div className="text-4xl font-black text-white font-mono">
                  {score} <span className="text-slate-500 text-lg font-bold">/ {quizQuestions.length}</span>
                </div>
                <div className="text-xs font-extrabold text-cyan-400 uppercase font-mono">
                  Score Percentage: {Math.round((score / quizQuestions.length) * 100)}%
                </div>
              </div>

              {/* Badge showcase */}
              {(() => {
                const badge = getBadgeDetails();
                return (
                  <div className={`p-4 rounded-2xl border ${badge.color} text-center space-y-1.5`}>
                    <div className="flex items-center justify-center gap-1">
                      <Award className="w-4 h-4" />
                      <span className="text-xs font-black uppercase tracking-wider">{badge.name}</span>
                    </div>
                    <p className="text-[11px] font-semibold leading-relaxed opacity-85">
                      {badge.desc}
                    </p>
                  </div>
                );
              })()}

              {/* Action Buttons */}
              <div className="flex gap-4 pt-2">
                <button
                  onClick={initQuiz}
                  className="flex-1 px-5 py-3 rounded-xl bg-slate-950 border border-slate-850 hover:border-slate-800 text-slate-300 font-bold text-xs tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer group"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500 group-hover:rotate-180 transition-transform duration-500" />
                  Retry Quiz
                </button>

                <button
                  onClick={onRedirectToTerminal}
                  className="flex-1 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs tracking-wider transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-500/10"
                >
                  Start Trading
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          )}

        </div>
      )}

      {/* TAB 3: VIDEO LESSONS */}
      {activeTab === 'videos' && (
        <div className="space-y-6 animate-fadeIn">
          
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Tv className="w-5 h-5 text-cyan-400" />
                Curated Financial Academy Videos
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">Watch quick, informative modules to scale your investment capacities.</p>
            </div>
          </div>

          {/* Videos Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            
            {/* Blurry Coming Soon overlay wrapper */}
            <div className="absolute inset-0 bg-[#050811]/75 backdrop-blur-[6px] border border-cyan-500/15 rounded-3xl z-40 flex flex-col items-center justify-center p-6 text-center space-y-6 shadow-2xl">
              <div className="space-y-2 max-w-md">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-extrabold uppercase tracking-widest shadow-inner">
                  <Star className="w-3 h-3 animate-spin" />
                  Streaming integrations arriving in Q3 2026
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white">Academy Videos Coming Soon</h3>
                <p className="text-slate-400 text-xs font-semibold leading-relaxed">
                  We are finalising high-fidelity integrations with interactive streaming overlays, simulated annotations, and live portfolio backtests. 
                </p>
              </div>

              {/* Newsletter Subscribe Form inside Overlay */}
              <form onSubmit={handleSubscribe} className="relative w-full max-w-sm">
                {!emailSubscribed ? (
                  <div className="flex p-1 bg-slate-950/80 border border-slate-850 rounded-2xl">
                    <input
                      type="email"
                      required
                      placeholder="Enter email to get notified..."
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="bg-transparent pl-3 pr-2 text-xs text-white focus:outline-none flex-1 font-semibold font-sans"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-[10px] tracking-wider uppercase transition-all shadow-md"
                    >
                      Subscribe
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl font-bold flex items-center justify-center gap-1.5 animate-fadeIn">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Subscribed! We will alert you on publication dates.
                  </div>
                )}
              </form>
            </div>

            {/* Mocked Video Cards behind the blur */}
            {VIDEOS_DATA.map((video) => (
              <div 
                key={video.id}
                className="glass-panel rounded-2xl overflow-hidden border-slate-900/60 flex flex-col justify-between min-h-[300px] opacity-30 select-none pointer-events-none"
              >
                {/* Mock Thumbnail */}
                <div className="h-40 bg-slate-950 border-b border-slate-900/60 relative flex items-center justify-center">
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-slate-900/80 border border-slate-800 text-slate-400 text-[9px] font-bold uppercase tracking-wider">
                    {video.category}
                  </div>
                  <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-slate-900/80 text-white text-[10px] font-bold font-mono">
                    {video.duration}
                  </div>
                  
                  <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
                    <Play className="w-4 h-4 text-slate-400 ml-0.5" />
                  </div>
                </div>

                {/* Video Info */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-cyan-400 font-extrabold uppercase">{video.level}</span>
                      <span className="text-[9px] text-slate-500 font-semibold">{video.views}</span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-white line-clamp-1">{video.title}</h3>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-semibold line-clamp-2">{video.description}</p>
                  </div>

                  <div className="border-t border-slate-950 pt-2 flex justify-between items-center">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
                      <Lock className="w-3 h-3 text-slate-600" /> Locked Tab
                    </span>
                  </div>
                </div>

              </div>
            ))}

          </div>

        </div>
      )}

    </div>
  );
}

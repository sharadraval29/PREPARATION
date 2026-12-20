import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, BookOpen, Clock, Grid, Bookmark, Award, CheckCircle2, AlertCircle, XCircle, ArrowRight } from 'lucide-react';
import { cn } from '../utils/cn';
import { formatTime } from '../utils/formatTime';

// English-only clean Questions database
// Automated Google Translate will localize all text on-the-fly for any Indian language.
const sampleQuestions = [
  {
    id: 1,
    subject: 'Indian Polity',
    question: 'Which of the following Articles of the Constitution of India guarantees the Right to Equality before Law?',
    options: [
      'Article 14',
      'Article 19',
      'Article 21',
      'Article 32'
    ],
    correctIndex: 0,
    explanation: 'Article 14 guarantees equality before the law and equal protection of the laws within the territory of India. It applies to both citizens and foreigners, and forms part of the Basic Structure of the Constitution.'
  },
  {
    id: 2,
    subject: 'Quantitative Aptitude',
    question: 'A dishonest shopkeeper sells goods at cost price but uses a weight of 900 grams for 1 kg. What is his actual profit percentage?',
    options: [
      '9.09%',
      '10.00%',
      '11.11%',
      '12.50%'
    ],
    correctIndex: 2,
    explanation: 'Profit percentage is calculated based on the actual weight used. Profit % = (Error / (True Weight - Error)) * 100 = (100g / 900g) * 100 = 1/9 * 100 = 11.11%.'
  },
  {
    id: 3,
    subject: 'English Language',
    question: 'Select the synonym of the word: OBSTINATE',
    options: [
      'Flexible',
      'Stubborn',
      'Submissive',
      'Docile'
    ],
    correctIndex: 1,
    explanation: '"Obstinate" means stubbornly refusing to change one\'s opinion or chosen course of action, which is synonymous with "Stubborn". "Flexible", "Submissive", and "Docile" are antonyms.'
  },
  {
    id: 4,
    subject: 'General Science',
    question: 'Which of the following gases is primarily responsible for the greenhouse effect on Earth?',
    options: [
      'Nitrogen (N2)',
      'Oxygen (O2)',
      'Carbon Dioxide (CO2)',
      'Argon (Ar)'
    ],
    correctIndex: 2,
    explanation: 'Carbon dioxide (CO2) is the primary greenhouse gas emitted through human activities. It traps heat in the atmosphere, warming the planet. Methane, water vapor, and nitrous oxide are other greenhouse gases.'
  },
  {
    id: 5,
    subject: 'Current Affairs',
    question: 'The G20 Summit in 2023 was held in which city under India\'s presidency?',
    options: [
      'New Delhi',
      'Mumbai',
      'Bengaluru',
      'Gandhinagar'
    ],
    correctIndex: 0,
    explanation: 'The 18th G20 Summit was successfully held in New Delhi, India, on September 9-10, 2023, at the Bharat Mandapam Convention Centre.'
  }
];

const languagesList = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'bn', label: 'বাংলা (Bengali)' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'mr', label: 'मराठी (Marathi)' },
  { code: 'gu', label: 'ગુજરાતી (Gujarati)' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { code: 'ml', label: 'മലയാളം (Malayalam)' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)' },
  { code: 'ur', label: 'اردו (Urdu)' },
  { code: 'or', label: 'ଓଡ଼ିଆ (Odia)' },
  { code: 'as', label: 'অসমীয়া (Assamese)' }
];

export default function QuizEngine({ onExit }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState(Array(sampleQuestions.length).fill(null));
  const [marked, setMarked] = useState(Array(sampleQuestions.length).fill(false));
  const [visited, setVisited] = useState(Array(sampleQuestions.length).fill(false));
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes (600s)
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  const timerRef = useRef(null);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Programmatically forward events and cookies to hidden Google Translate widget
  function triggerGoogleTranslate(langCode) {
    const googleSelect = document.querySelector('select.goog-te-combo');
    if (googleSelect) {
      googleSelect.value = langCode;
      googleSelect.dispatchEvent(new Event('change'));
    } else {
      // Retry polling until Google Translate completes script compilation in background
      setTimeout(() => triggerGoogleTranslate(langCode), 150);
    }
  }

  function handleLanguageChange(langCode) {
    setSelectedLanguage(langCode);
    
    // Set cookies explicitly to store user selection and trigger on-the-fly updates
    document.cookie = `googtrans=/en/${langCode}; path=/`;
    document.cookie = `googtrans=/en/${langCode}; path=/; domain=localhost`;
    document.cookie = `googtrans=/en/${langCode}; path=/; domain=.localhost`;

    triggerGoogleTranslate(langCode);
    setIsDropdownOpen(false);
  }

  // Read cookie on mount to sync custom dropdown with previous translations
  useEffect(() => {
    const getTransCookie = () => {
      const match = document.cookie.match(/(^| )googtrans=([^;]+)/);
      if (match) {
        const parts = match[2].split('/');
        const activeLang = parts[parts.length - 1];
        if (activeLang && activeLang !== 'en') {
          setSelectedLanguage(activeLang);
        }
      }
    };
    getTransCookie();
  }, []);

  // Dynamically load Google Translate Script on Mount with robust check & retry loops
  useEffect(() => {
    let timerId = null;
    let intervalId = null;

    const initTranslate = () => {
      if (window.google && window.google.translate) {
        const container = document.getElementById('google_translate_element');
        // Initialize only if empty to avoid double select elements
        if (container && !container.innerHTML) {
          new window.google.translate.TranslateElement(
            {
              pageLanguage: 'en',
              includedLanguages: 'en,hi,bn,te,ta,mr,gu,kn,ml,pa,ur,or,as',
              autoDisplay: false,
            },
            'google_translate_element'
          );
        }
      }
    };

    window.googleTranslateElementInit = initTranslate;

    const existingScript = document.getElementById('google-translate-script');
    if (!existingScript) {
      const addScript = document.createElement('script');
      addScript.id = 'google-translate-script';
      addScript.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      addScript.async = true;
      addScript.defer = true;
      addScript.onload = () => {
        timerId = setTimeout(initTranslate, 100);
      };
      document.body.appendChild(addScript);
    } else {
      // If script tags exist, wait a moment for DOM load, then poll if google is not fully ready yet
      timerId = setTimeout(() => {
        if (window.google && window.google.translate) {
          initTranslate();
        } else {
          intervalId = setInterval(() => {
            if (window.google && window.google.translate) {
              initTranslate();
              clearInterval(intervalId);
            }
          }, 100);
        }
      }, 100);
    }

    return () => {
      if (timerId) clearTimeout(timerId);
      if (intervalId) clearInterval(intervalId);
      document.body.style.top = '0px';
    };
  }, []);

  // Set first question as visited
  useEffect(() => {
    const updatedVisited = [...visited];
    updatedVisited[currentIdx] = true;
    setVisited(updatedVisited);
  }, [currentIdx]);

  // Countdown timer
  useEffect(() => {
    if (!isSubmitted) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleSubmitTest(true); // Force submit on timer expiry
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isSubmitted]);

  // Calculate scores
  const scoreSummary = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;

    answers.forEach((ans, i) => {
      if (ans === null) {
        unattempted++;
      } else if (ans === sampleQuestions[i].correctIndex) {
        correct++;
      } else {
        incorrect++;
      }
    });

    const marksPerCorrect = 2;
    const penaltyPerIncorrect = 0.5;
    const finalScore = (correct * marksPerCorrect) - (incorrect * penaltyPerIncorrect);
    const maxScore = sampleQuestions.length * marksPerCorrect;

    return {
      correct,
      incorrect,
      unattempted,
      finalScore,
      maxScore,
      marksPerCorrect,
      penaltyPerIncorrect
    };
  }, [answers]);

  function handleSelectOption(optionIndex) {
    if (isReviewMode) return; // Locked in review mode
    const updated = [...answers];
    updated[currentIdx] = optionIndex;
    setAnswers(updated);
  }

  // Google Translate resets selections dynamically, so we maintain internal state mapping safely
  function handleToggleMark() {
    if (isReviewMode) return;
    const updated = [...marked];
    updated[currentIdx] = !updated[currentIdx];
    setMarked(updated);
  }

  function handleClearAnswer() {
    if (isReviewMode) return;
    const updated = [...answers];
    updated[currentIdx] = null;
    setAnswers(updated);
  }

  function handleSubmitTest(force = false) {
    if (force) {
      setIsSubmitted(true);
      setShowSubmitModal(true);
      clearInterval(timerRef.current);
    } else {
      setShowSubmitModal(true);
    }
  }

  function handleConfirmSubmit() {
    setIsSubmitted(true);
    clearInterval(timerRef.current);
  }

  function handleReviewSolutions() {
    setIsReviewMode(true);
    setShowSubmitModal(false);
    setCurrentIdx(0); // Reset to first question for review
  }

  const currentQuestion = sampleQuestions[currentIdx];

  return (
    <div className="min-h-screen bg-brand-slate text-brand-charcoal flex flex-col z-50 relative select-none">
      
      {/* 1. TOP STICKY HEADER */}
      <header className="notranslate sticky top-0 bg-white border-b border-brand-slate-border py-4 px-4 sm:px-6 lg:px-8 shadow-sm flex items-center justify-between z-30" translate="no">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="flex items-center gap-1 text-slate-500 hover:text-brand-orange font-bold text-xs sm:text-sm transition-colors border border-slate-200 hover:border-brand-orange bg-slate-50 hover:bg-orange-50 px-3 py-2 rounded-xl cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Exit Test</span>
          </button>
          
          <div className="h-6 w-[1px] bg-slate-200 hidden sm:block" />

          <div>
            <h1 className="font-extrabold text-slate-900 text-sm sm:text-base md:text-lg line-clamp-1">
              SSC CGL Tier-1 Full Mock Test
            </h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider hidden sm:block">
              {isReviewMode ? 'Review Mode • Solutions Unlocked' : 'Active Assessment Session'}
            </p>
          </div>
        </div>

        {/* Live controls and Google Translate Dropdown Selector */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          
          {/* Target Container for Google Translate Element (Rendered in DOM, hidden offscreen) */}
          <div id="google_translate_element" className="absolute -top-[9999px] -left-[9999px] opacity-0 pointer-events-none" />

          {/* Custom Theme-matched Languages Dropdown Picker */}
          <div ref={dropdownRef} className="notranslate relative flex items-center" translate="no">
            <button
              onClick={() => setIsDropdownOpen(prev => !prev)}
              className="flex items-center gap-2 bg-white border-2 border-slate-200 hover:border-brand-orange hover:bg-orange-50/20 px-3.5 py-2 rounded-xl transition-all shadow-sm group cursor-pointer"
            >
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider hidden md:inline group-hover:text-brand-orange transition-colors">Languages</span>
              <span className="text-slate-700 group-hover:text-brand-orange font-bold text-xs sm:text-sm transition-colors">
                {languagesList.find(l => l.code === selectedLanguage)?.label.split(' ')[0]}
              </span>
              <span className="text-slate-400 group-hover:text-brand-orange text-[9px] transition-colors ml-0.5">▼</span>
            </button>

            {/* Scrollable Language Dropdown (Displays max ~5 items) */}
            {isDropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden py-1 max-h-[195px] overflow-y-auto">
                {languagesList.map((lang) => {
                  const isCurrent = selectedLanguage === lang.code;
                  return (
                    <button
                      key={lang.code}
                      onClick={() => handleLanguageChange(lang.code)}
                      className={cn(
                        "w-full text-left px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer",
                        isCurrent 
                          ? "bg-brand-orange text-white" 
                          : "text-slate-700 hover:bg-orange-50 hover:text-brand-orange"
                      )}
                    >
                      {lang.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Timer Badge */}
          {!isSubmitted && (
            <div className={cn(
              "notranslate px-3 py-2 rounded-full flex items-center gap-1.5 font-mono text-xs sm:text-sm font-extrabold border transition-all duration-300 animate-glow-pulse",
              timeRemaining < 60 
                ? "bg-rose-50 text-rose-600 border-rose-200 shadow-rose-200" 
                : "bg-orange-50 text-brand-orange border-brand-orange/20 shadow-glow-orange"
            )} translate="no">
              <Clock className={cn("w-4 h-4", timeRemaining < 60 && "animate-spin-slow")} />
              <span>{formatTime(timeRemaining)}</span>
            </div>
          )}

          {isReviewMode ? (
            <button
              onClick={onExit}
              className="bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl shadow-glow-orange hover:shadow-glow-orange-lg transition-all cursor-pointer"
            >
              Finish Review
            </button>
          ) : (
            <button
              onClick={() => handleSubmitTest(false)}
              className="bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl shadow-glow-orange hover:shadow-glow-orange-lg transition-all cursor-pointer"
            >
              Submit
            </button>
          )}
        </div>
      </header>

      {/* 2. MAIN GRID CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 overflow-y-auto">
        
        {/* LEFT PANEL: QUESTION CONTAINER */}
        <section className="lg:col-span-9 flex flex-col justify-between bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm min-h-[500px]">
          <div>
            {/* Subject, Index & Bookmark Bar */}
            <div className="notranslate flex items-center justify-between pb-4 border-b border-slate-100 mb-6" translate="no">
              <div className="space-y-1">
                <span className="bg-slate-100 text-slate-500 font-extrabold text-[10px] sm:text-xs px-2.5 py-1 rounded-lg">
                  {currentQuestion.subject}
                </span>
                <div className="text-slate-500 text-xs sm:text-sm font-semibold pt-1">
                  Question <span className="font-extrabold text-slate-900">{currentIdx + 1}</span> of {sampleQuestions.length}
                </div>
              </div>

              {!isReviewMode && (
                <button
                  onClick={handleToggleMark}
                  className={cn(
                    "flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer",
                    marked[currentIdx]
                      ? "bg-amber-50 text-amber-600 border-amber-300"
                      : "bg-white text-slate-400 border-slate-200 hover:text-slate-600 hover:border-slate-300"
                  )}
                >
                  <Bookmark className={cn("w-4 h-4", marked[currentIdx] && "fill-current")} />
                  <span>{marked[currentIdx] ? 'Marked for Review' : 'Mark for Review'}</span>
                </button>
              )}
            </div>

            {/* Question Text */}
            <div className="space-y-6">
              <h2 className="font-extrabold text-slate-800 text-base sm:text-lg md:text-xl leading-relaxed">
                {currentQuestion.question}
              </h2>

              {/* Options Grid */}
              <div className="space-y-3.5">
                {currentQuestion.options.map((opt, oIdx) => {
                  const letter = String.fromCharCode(65 + oIdx); // A, B, C, D
                  const isSelected = answers[currentIdx] === oIdx;
                  const isCorrect = currentQuestion.correctIndex === oIdx;
                  
                  // Style logic based on state
                  let cardStyle = "border-slate-200 hover:border-brand-orange hover:bg-slate-50/50";
                  let prefixStyle = "bg-slate-100 text-slate-500 border-slate-200";

                  if (isSelected && !isReviewMode) {
                    cardStyle = "border-brand-orange bg-orange-50/30";
                    prefixStyle = "bg-brand-orange text-white border-brand-orange";
                  }

                  if (isReviewMode) {
                    if (isCorrect) {
                      cardStyle = "border-emerald-500 bg-emerald-50/20";
                      prefixStyle = "bg-emerald-500 text-white border-emerald-500";
                    } else if (isSelected && !isCorrect) {
                      cardStyle = "border-rose-500 bg-rose-50/20";
                      prefixStyle = "bg-rose-500 text-white border-rose-500";
                    } else {
                      cardStyle = "border-slate-100 opacity-60 pointer-events-none";
                    }
                  }

                  return (
                    <div
                      key={oIdx}
                      onClick={() => handleSelectOption(oIdx)}
                      className={cn(
                        "flex items-center gap-4 p-4 rounded-2xl border-2 text-sm sm:text-base font-semibold transition-all duration-200 cursor-pointer select-none",
                        cardStyle
                      )}
                    >
                      {/* Letter Prefix Icon Indicator */}
                      <div className={cn(
                        "notranslate w-8 h-8 rounded-lg flex items-center justify-center border font-bold text-xs sm:text-sm transition-colors",
                        prefixStyle
                      )} translate="no">
                        {isReviewMode && isCorrect ? '✓' : isReviewMode && isSelected && !isCorrect ? '✗' : letter}
                      </div>

                      {/* Option Text */}
                      <span className="text-slate-700 flex-1">{opt}</span>

                      {/* Radio dot element (testing mode only) */}
                      {!isReviewMode && (
                        <div className={cn(
                          "w-4 h-4 rounded-full border flex items-center justify-center",
                          isSelected ? "border-brand-orange" : "border-slate-300"
                        )}>
                          {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-brand-orange" />}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Explanation box (rendered in Review Solutions mode) */}
            {isReviewMode && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3"
              >
                <div className="notranslate flex items-center gap-2 text-emerald-600 font-extrabold text-sm uppercase tracking-wide" translate="no">
                  <BookOpen className="w-4 h-4" />
                  <span>Syllabus Explanation</span>
                </div>
                <p className="text-slate-600 text-sm font-semibold leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </motion.div>
            )}
          </div>

          {/* BOTTOM CONTROLS */}
          <div className="notranslate flex items-center justify-between border-t border-slate-100 pt-6 mt-8" translate="no">
            <button
              onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
              disabled={currentIdx === 0}
              className="flex items-center gap-1 text-slate-500 disabled:opacity-40 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-300 cursor-pointer disabled:cursor-not-allowed"
            >
              Previous
            </button>

            {!isReviewMode && answers[currentIdx] !== null && (
              <button
                onClick={handleClearAnswer}
                className="text-rose-500 hover:text-rose-600 text-xs sm:text-sm font-bold cursor-pointer"
              >
                Clear Response
              </button>
            )}

            {currentIdx < sampleQuestions.length - 1 ? (
              <button
                onClick={() => setCurrentIdx((p) => p + 1)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl cursor-pointer"
              >
                Next
              </button>
            ) : (
              !isReviewMode && (
                <button
                  onClick={() => handleSubmitTest(false)}
                  className="bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-glow-orange cursor-pointer"
                >
                  Submit
                </button>
              )
            )}
          </div>
        </section>

        {/* RIGHT PANEL: PALETTE SIDEBAR */}
        <aside className="notranslate lg:col-span-3 space-y-6" translate="no">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-6">
            
            {/* Palette Header */}
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-slate-800 font-extrabold text-sm uppercase tracking-wide">
              <Grid className="w-4.5 h-4.5 text-brand-orange" />
              <span>Question Palette</span>
            </div>

            {/* Numbers Grid */}
            <div className="grid grid-cols-5 gap-3.5">
              {sampleQuestions.map((q, idx) => {
                const isCurrent = currentIdx === idx;
                const isAnswered = answers[idx] !== null;
                const isMarked = marked[idx];
                
                let paletteBtnClass = "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200";

                if (isAnswered) {
                  paletteBtnClass = "bg-emerald-500 text-white border-emerald-600 shadow-sm shadow-emerald-200";
                }
                
                if (isMarked) {
                  paletteBtnClass = "bg-amber-500 text-white border-amber-600 shadow-sm shadow-amber-200";
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={cn(
                      "w-10 h-10 rounded-xl border flex items-center justify-center font-extrabold text-sm transition-all cursor-pointer relative",
                      paletteBtnClass,
                      isCurrent && "ring-4 ring-brand-orange/45 border-brand-orange ring-offset-2 scale-105"
                    )}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Colors Legend */}
            <div className="border-t border-slate-100 pt-5 space-y-3">
              <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Status Legend</div>
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-600">
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 bg-emerald-500 rounded-md" />
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 bg-amber-500 rounded-md" />
                  <span>Marked</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 bg-slate-100 border border-slate-200 rounded-md" />
                  <span>Unvisited</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 rounded-md ring-2 ring-brand-orange border border-brand-orange" />
                  <span>Current</span>
                </div>
              </div>
            </div>

          </div>
        </aside>

      </main>

      {/* 3. POST-TEST SCORECARD MODAL */}
      <AnimatePresence>
        {showSubmitModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Blur Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSubmitted && setShowSubmitModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="notranslate bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 md:p-8 max-w-lg w-full relative z-10 text-center"
              translate="no"
            >
              
              {/* Dynamic Modal Content (Confirm vs Scorecard) */}
              {!isSubmitted ? (
                // Pre-submit confirmation content
                <div className="space-y-6">
                  <div className="w-16 h-16 rounded-full bg-orange-50 border border-brand-orange/20 text-brand-orange flex items-center justify-center mx-auto shadow-glow-orange">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-extrabold text-slate-900 text-xl sm:text-2xl">Submit Mock Test?</h3>
                    <p className="text-slate-500 font-semibold text-sm">
                      Are you sure you want to finish the exam? You will not be able to change your responses after submitting.
                    </p>
                  </div>

                  {/* Quick stats on attempt status */}
                  <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-extrabold text-slate-800">
                        {answers.filter(a => a !== null).length}
                      </div>
                      <div className="text-[10px] text-slate-400 font-extrabold uppercase">Answered</div>
                    </div>
                    <div>
                      <div className="text-2xl font-extrabold text-slate-800">
                        {answers.filter(a => a === null).length}
                      </div>
                      <div className="text-[10px] text-slate-400 font-extrabold uppercase">Unattempted</div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-2">
                    <button
                      onClick={() => setShowSubmitModal(false)}
                      className="flex-1 border-2 border-slate-200 hover:border-slate-300 text-slate-700 font-bold py-3.5 rounded-2xl cursor-pointer"
                    >
                      Resume Test
                    </button>
                    <button
                      onClick={handleConfirmSubmit}
                      className="flex-1 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold py-3.5 rounded-2xl shadow-glow-orange cursor-pointer"
                    >
                      Confirm Submit
                    </button>
                  </div>
                </div>
              ) : (
                // Post-submit Scorecard Report content
                <div className="space-y-6">
                  
                  {/* Animated Success Badge */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: [0, 1.2, 1] }}
                    transition={{ duration: 0.4 }}
                    className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 border border-emerald-100 flex items-center justify-center mx-auto shadow-sm"
                  >
                    <CheckCircle2 className="w-9 h-9 fill-emerald-50/50" />
                  </motion.div>

                  <div className="space-y-2">
                    <h3 className="font-extrabold text-slate-900 text-xl sm:text-2xl">Exam Performance Card</h3>
                    <p className="text-slate-500 font-semibold text-xs sm:text-sm">
                      Your test session was successfully recorded on the platform.
                    </p>
                  </div>

                  {/* Marks Breakdown Widget */}
                  <div className="bg-gradient-to-tr from-brand-orange/5 to-brand-orange-light/10 border border-brand-orange/15 rounded-3xl p-6 text-center">
                    <div className="text-4xl font-extrabold text-brand-orange">
                      {scoreSummary.finalScore.toFixed(2)}
                      <span className="text-lg font-semibold text-slate-400">/{scoreSummary.maxScore}</span>
                    </div>
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">Final Score</div>
                    <div className="text-[10px] text-slate-400 font-semibold mt-2">
                      Correct: +{scoreSummary.marksPerCorrect} • Incorrect: -{scoreSummary.penaltyPerIncorrect}
                    </div>
                  </div>

                  {/* Stats Grid Breakdown */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-3.5 text-center">
                      <div className="text-xl font-extrabold text-emerald-600">{scoreSummary.correct}</div>
                      <div className="text-[9px] text-slate-400 font-extrabold uppercase">Correct</div>
                    </div>
                    
                    <div className="bg-rose-50/50 border border-rose-100 rounded-2xl p-3.5 text-center">
                      <div className="text-xl font-extrabold text-rose-500">{scoreSummary.incorrect}</div>
                      <div className="text-[9px] text-slate-400 font-extrabold uppercase">Incorrect</div>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 text-center">
                      <div className="text-xl font-extrabold text-slate-500">{scoreSummary.unattempted}</div>
                      <div className="text-[9px] text-slate-400 font-extrabold uppercase">Unattempted</div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      onClick={onExit}
                      className="w-full sm:flex-1 border-2 border-slate-200 hover:border-slate-300 text-slate-700 font-bold py-3.5 rounded-2xl cursor-pointer"
                    >
                      Return Home
                    </button>
                    <button
                      onClick={handleReviewSolutions}
                      className="w-full sm:flex-1 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold py-3.5 rounded-2xl shadow-glow-orange flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Review Solutions</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

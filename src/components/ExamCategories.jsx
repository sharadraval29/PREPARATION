import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Clock, Calendar, CheckSquare, BarChart, ArrowRight, ShieldCheck } from 'lucide-react';

const categories = ['All', 'UPSC', 'SSC', 'Banking', 'Railway', 'State PSC'];

const mockTests = [
  { id: 1, title: 'UPSC CSE Prelims Mock Test (GS Paper-1)', category: 'UPSC', duration: 120, questions: 100, difficulty: 'Hard', marks: 200, negative: '0.33 mark', syllabus: 'History, Polity, Geography, Economy, Current Affairs' },
  { id: 2, title: 'SSC CGL Tier-1 Combo Mock Exam #12', category: 'SSC', duration: 60, questions: 100, difficulty: 'Medium', marks: 200, negative: '0.50 mark', syllabus: 'Reasoning, Quant, English, General Awareness' },
  { id: 3, title: 'SBI PO Prelims Full-Length Test Suite', category: 'Banking', duration: 60, questions: 100, difficulty: 'Hard', marks: 100, negative: '0.25 mark', syllabus: 'English Language, Quant Aptitude, Reasoning Ability' },
  { id: 4, title: 'RRB NTPC CBT-1 Mock Paper #05', category: 'Railway', duration: 90, questions: 120, difficulty: 'Easy', marks: 120, negative: '0.33 mark', syllabus: 'General Awareness, Math, General Intelligence' },
  { id: 5, title: 'IBPS Clerk Prelims Speed Test #23', category: 'Banking', duration: 60, questions: 100, difficulty: 'Easy', marks: 100, negative: '0.25 mark', syllabus: 'English, Numerical Ability, Reasoning' },
  { id: 6, title: 'BPSC Prelims Combined Competitive Test', category: 'State PSC', duration: 120, questions: 150, difficulty: 'Medium', marks: 150, negative: '0.25 mark', syllabus: 'Bihar Special, General Studies, General Science' },
  { id: 7, title: 'SSC CHSL Mock Test (Latest Pattern)', category: 'SSC', duration: 60, questions: 100, difficulty: 'Medium', marks: 200, negative: '0.50 mark', syllabus: 'Reasoning, Quantitative, English, GK' },
  { id: 8, title: 'UPPSC Prelims General Studies Paper-1', category: 'State PSC', duration: 120, questions: 150, difficulty: 'Hard', marks: 200, negative: '0.33 mark', syllabus: 'UP Special, Geography, Polity, Science & Technology' }
];

export default function ExamCategories({ onStartTest }) {
  const [activeTab, setActiveTab] = useState('All');

  // Filter lists based on tab
  const filteredTests = useMemo(() => {
    return mockTests.filter((test) => activeTab === 'All' || test.category === activeTab);
  }, [activeTab]);

  return (
    <section id="categories" className="py-20 bg-white relative">
      {/* Background elements */}
      <div className="absolute top-1/2 left-0 w-80 h-80 rounded-full bg-slate-100 blur-[80px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Block */}
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-orange" />
            <span>High-Yield Test Series</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Curated Mock Tests & Exam Categories
          </h2>
          <p className="text-slate-600 text-base sm:text-lg font-medium">
            Select your target exam and access standard examination mocks formulated by retired civil servants and expert panels.
          </p>
        </div>

        {/* Categories Tab Navigation */}
        <div className="flex justify-center mb-12">
          <div className="flex bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/40 overflow-x-auto max-w-full no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`relative px-5 py-2.5 rounded-xl text-sm font-semibold tracking-wide cursor-pointer transition-all duration-200 whitespace-nowrap ${
                  activeTab === cat ? 'text-orange' : 'text-slate-600 hover:text-brand-orange'
                }`}
              >
                {/* Active Tab Background Slider */}
                {activeTab === cat && (
                  <motion.div
                    layoutId="activeCategoryBg"
                    className="absolute inset-0 bg-brand-orange rounded-xl -z-10 shadow-glow-orange"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Tests Grid */}
        <motion.div 
          layout 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredTests.map((test) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                transition={{ duration: 0.25 }}
                key={test.id}
                className="bg-white border border-slate-200/80 rounded-3xl p-6 hover-glow shadow-sm flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Visual Category Border */}
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-brand-orange/60 to-brand-orange-light/20" />

                {/* Card Top Info */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="bg-orange-50 text-brand-orange font-extrabold text-[10px] sm:text-xs px-3 py-1 rounded-xl">
                      {test.category} Exam
                    </span>
                    
                    {/* Difficulty Badge */}
                    <div className="flex items-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        test.difficulty === 'Easy' ? 'bg-emerald-500' :
                        test.difficulty === 'Medium' ? 'bg-amber-500' : 'bg-rose-500'
                      }`} />
                      <span className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">{test.difficulty}</span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="font-extrabold text-slate-800 text-lg sm:text-xl group-hover:text-brand-orange transition-colors duration-200 line-clamp-2">
                    {test.title}
                  </h3>

                  {/* Syllabus / Subtopics brief */}
                  <p className="text-xs text-slate-500 line-clamp-2 font-medium">
                    Syllabus: {test.syllabus}
                  </p>
                </div>

                {/* Card Stats Grid */}
                <div className="grid grid-cols-3 gap-2 my-6 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-slate-400 font-extrabold uppercase">Questions</div>
                    <div className="text-sm font-extrabold text-slate-700 flex items-center justify-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                      <span>{test.questions}</span>
                    </div>
                  </div>
                  <div className="space-y-0.5 border-x border-slate-200/60">
                    <div className="text-[10px] text-slate-400 font-extrabold uppercase">Duration</div>
                    <div className="text-sm font-extrabold text-slate-700 flex items-center justify-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{test.duration} m</span>
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-slate-400 font-extrabold uppercase">Max Marks</div>
                    <div className="text-sm font-extrabold text-slate-700 flex items-center justify-center gap-1">
                      <BarChart className="w-3.5 h-3.5 text-slate-400" />
                      <span>{test.marks}</span>
                    </div>
                  </div>
                </div>

                {/* Card Action Area */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-auto">
                  <div className="text-[10px] text-slate-400 font-semibold">
                    Negative Marking: <span className="font-bold text-rose-500">{test.negative}</span>
                  </div>
                  <button 
                    onClick={() => onStartTest(test.id)}
                    className="bg-brand-orange hover:bg-brand-orange-hover text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-glow-orange hover:shadow-glow-orange-lg flex items-center gap-1.5 transition-all duration-300 transform group-hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Take Test</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

      </div>
    </section>
  );
}

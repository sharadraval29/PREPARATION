import React from 'react';
import { motion } from 'framer-motion';
import { Users, CheckCircle, TrendingUp, Search, Play, Award, Sparkles } from 'lucide-react';

const stats = [
  { icon: Users, label: 'Active Aspirants', value: '52,400+', color: 'text-blue-500', bg: 'bg-blue-50' },
  { icon: Award, label: 'Verified Pass Rate', value: '98.6%', color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { icon: TrendingUp, label: 'Success Growth', value: '12x', color: 'text-amber-500', bg: 'bg-amber-50' },
];

export default function Hero({ onStartTest }) {
  return (
    <section id="home" className="relative min-h-screen pt-24 sm:pt-32 pb-16 flex items-center overflow-hidden grid-bg-pattern">
      {/* Decorative Radial Glow Backgrounds */}
      <div className="absolute inset-0 grid-bg-radial pointer-events-none z-0" />
      <div className="absolute top-1/4 left-1/10 w-96 h-96 rounded-full bg-brand-orange/10 blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/10 w-[400px] h-[400px] rounded-full bg-brand-orange-light/10 blur-[150px] pointer-events-none z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Heading and CTAs */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-7 text-center lg:text-left space-y-6 sm:space-y-8"
          >
            {/* Tag / Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-50 border border-brand-orange/20 text-brand-orange font-semibold text-xs sm:text-sm tracking-wide mx-auto lg:mx-0">
              <Sparkles className="w-4 h-4 animate-spin-slow" style={{ animationDuration: '6s' }} />
              <span>Next-Gen Exam Analytics 2026</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight tracking-tight">
              Ace Your Government Exams with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange to-brand-orange-light shadow-sm">
                Data-Driven Practice
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 font-medium leading-relaxed">
              Prepare for SSC, UPSC, Banking, & State PSCs with targeted topic tests and real-time community search trends. Gain the ultimate edge.
            </p>

            {/* Call to Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onStartTest}
                className="w-full sm:w-auto bg-brand-orange hover:bg-brand-orange-hover text-white text-base font-bold px-8 py-4 rounded-2xl shadow-glow-orange hover:shadow-glow-orange-lg flex items-center justify-center gap-2.5 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
              >
                <span>Start Free Test</span>
                <Play className="w-5 h-5 fill-current text-white" />
              </button>
              <a
                href="#trending"
                className="w-full sm:w-auto bg-white hover:bg-slate-50 text-slate-800 border-2 border-brand-orange/30 hover:border-brand-orange text-base font-bold px-8 py-4 rounded-2xl flex items-center justify-center gap-2.5 transition-all duration-300 hover:-translate-y-1 shadow-sm"
              >
                <span>Explore Topics</span>
                <Search className="w-5 h-5 text-brand-orange" />
              </a>
            </div>

            {/* Social Trust Metrics */}
            <div className="pt-4 sm:pt-6 border-t border-slate-200/80 grid grid-cols-3 gap-4 max-w-lg mx-auto lg:mx-0">
              {stats.map((stat, i) => (
                <div key={i} className="text-center lg:text-left">
                  <div className="text-xl sm:text-2xl font-extrabold text-slate-800">{stat.value}</div>
                  <div className="text-xs sm:text-sm text-slate-500 font-semibold mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Interactive Card Dashboard UI */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
            className="lg:col-span-5 relative flex justify-center"
          >
            {/* Background Decorative Rings/Glow */}
            <div className="absolute w-[110%] h-[110%] border-2 border-dashed border-brand-orange/15 rounded-full animate-spin-slow pointer-events-none -z-10" style={{ animationDuration: '40s' }} />
            
            {/* Interactive Platform Dashboard Mockup */}
            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-6 space-y-6 relative hover-glow">
              
              {/* Card Header: Live Feed */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Live Practice Hub</span>
                </div>
                <span className="text-xs bg-orange-100 text-brand-orange px-2.5 py-1 rounded-full font-bold">UPSC Preps</span>
              </div>

              {/* Central Widget: Active Quiz/Test status */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-brand-orange/5 rounded-full -mr-6 -mt-6 group-hover:scale-110 transition-transform duration-300" />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-white font-bold">
                    GK
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm sm:text-base">CSAT General Studies Test 07</h3>
                    <p className="text-xs text-slate-500">Live Mock • Active now</p>
                  </div>
                </div>
                
                {/* Stats Bar */}
                <div className="mt-4 flex items-center justify-between text-xs text-slate-600 font-semibold border-t border-slate-200/60 pt-3">
                  <div>12,450 Joined</div>
                  <div className="text-brand-orange">Ends in 25 mins</div>
                </div>
              </div>

              {/* Stats Grid inside Card */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-orange-50/50 rounded-2xl p-4 border border-brand-orange/10 flex flex-col justify-between">
                  <div className="text-xs font-bold text-slate-500">Practice Score</div>
                  <div className="mt-2 text-2xl font-extrabold text-brand-orange">425<span className="text-xs font-semibold text-slate-400">/500</span></div>
                  <div className="text-[10px] text-emerald-600 font-bold mt-1">↑ 8% from last week</div>
                </div>
                
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col justify-between">
                  <div className="text-xs font-bold text-slate-500">Active Streaks</div>
                  <div className="mt-2 text-2xl font-extrabold text-slate-800">12 <span className="text-xs font-semibold text-slate-400">Days</span></div>
                  <div className="text-[10px] text-orange-500 font-bold mt-1">🔥 Top 5% Aspirant</div>
                </div>
              </div>

              {/* Feed: Student Activity Logs */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Recent Achievements</div>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-orange-100 text-brand-orange flex items-center justify-center font-extrabold text-[10px]">A</div>
                      <span className="font-semibold text-slate-700">Aditya (SSC CGL)</span>
                    </div>
                    <span className="text-emerald-600 font-bold">100% Accuracy</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-extrabold text-[10px]">P</div>
                      <span className="font-semibold text-slate-700">Priya (SBI PO)</span>
                    </div>
                    <span className="text-brand-orange font-bold">Completed Set #4</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Absolute Overlay Glow Card */}
            <div className="absolute -bottom-6 -left-6 bg-slate-900 text-white rounded-2xl p-4 shadow-xl border border-slate-800 flex items-center gap-3 animate-bounce-slow pointer-events-none hidden sm:flex">
              <div className="w-10 h-10 rounded-full bg-brand-orange/20 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-brand-orange" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-bold">Data-Driven Edge</div>
                <div className="text-sm font-extrabold">Instant Analytics Report</div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

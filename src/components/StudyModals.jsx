import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, ShieldAlert, Sparkles, Lock, ArrowRight } from 'lucide-react';
import { useStudyReminder } from '../context/StudyReminderContext';

export function SoftReminderModal({ onTriggerAuth }) {
  const { showSoftReminder, setShowSoftReminder } = useStudyReminder();

  return (
    <AnimatePresence>
      {showSoftReminder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSoftReminder(false)}
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="notranslate bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 max-w-md w-full relative z-10 text-center space-y-6"
            translate="no"
          >
            {/* Icon Banner */}
            <div className="w-16 h-16 rounded-full bg-orange-50 border border-brand-orange/20 text-brand-orange flex items-center justify-center mx-auto shadow-glow-orange">
              <Clock className="w-8 h-8 animate-pulse" />
            </div>

            {/* Title & Copy */}
            <div className="space-y-2">
              <h3 className="font-extrabold text-slate-900 text-xl sm:text-2xl leading-tight">
                Time for a Quick Break or Practice Review!
              </h3>
              <p className="text-slate-500 font-semibold text-xs sm:text-sm leading-relaxed">
                You've been studying for 1 minute! Create a free account to track your mock test progress, save bookmarked questions, and view detailed analytical reports.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 pt-2">
              <button
                onClick={() => {
                  setShowSoftReminder(false);
                  onTriggerAuth();
                }}
                className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-glow-orange hover:shadow-glow-orange-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Register / Log In Now</span>
                <Sparkles className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowSoftReminder(false)}
                className="w-full border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-bold text-xs py-3.5 rounded-2xl cursor-pointer"
              >
                Keep Studying as Guest
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function HardLockModal({ onTriggerAuth }) {
  const { showHardLock, setShowHardLock } = useStudyReminder();

  return (
    <AnimatePresence>
      {showHardLock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop (Clicking outside does nothing - non-dismissable) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/70 backdrop-blur-md"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="notranslate bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 max-w-md w-full relative z-10 text-center space-y-6"
            translate="no"
          >
            {/* Warning Lock Shield Icon */}
            <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-200 text-rose-500 flex items-center justify-center mx-auto shadow-sm">
              <Lock className="w-8 h-8" />
            </div>

            {/* Title & Copy */}
            <div className="space-y-2">
              <h3 className="font-extrabold text-slate-900 text-xl sm:text-2xl leading-tight">
                Register to Unlock Unlimited Exam Access
              </h3>
              <p className="text-slate-500 font-semibold text-xs sm:text-sm leading-relaxed">
                Your 1-minute free guest preview has ended. Please sign up now to continue taking mock tests and exploring topics.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 pt-2">
              <button
                onClick={() => {
                  setShowHardLock(false);
                  onTriggerAuth();
                }}
                className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-glow-orange hover:shadow-glow-orange-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setShowHardLock(false);
                  onTriggerAuth(); // Opens auth screen where they can log in
                }}
                className="w-full text-center text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors py-2 cursor-pointer"
              >
                Already Have an Account? Log In
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

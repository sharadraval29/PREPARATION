import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, Menu, X, ArrowRight } from 'lucide-react';
import { useStudyReminder } from '../context/StudyReminderContext';

const navLinks = [
  { name: 'Home', href: '#home' },
  { name: 'Popular Topics', href: '#trending' },
  { name: 'Exam Categories', href: '#categories' },
  { name: 'Mock Tests', href: '#categories' },
  { name: 'Reviews', href: '#reviews' },
];

const getInitials = (name) => {
  if (!name || typeof name !== 'string') return 'A';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function Navbar({ onAuthLaunch, onProfileLaunch }) {
  const [isOpen, setIsOpen] = useState(false);
  const { isRegistered, user, logout } = useStudyReminder();
  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : 'My Profile';
  const initials = getInitials(user?.name);

  return (
    <header className="fixed top-0 left-0 w-full z-50 glass-panel shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo Section */}
          <a href="#" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-orange to-brand-orange-light flex items-center justify-center text-white shadow-glow-orange group-hover:scale-105 transition-transform duration-300">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-brand-charcoal">
              GovExam <span className="text-brand-orange">Prep</span>
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-slate-600 hover:text-brand-orange font-medium text-sm sm:text-base transition-colors duration-200 relative group py-2"
              >
                {link.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-brand-orange transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4">
            {isRegistered ? (
              <>
                <button
                  onClick={onProfileLaunch}
                  className="flex items-center gap-2.5 bg-slate-100/80 hover:bg-orange-50 pl-1.5 pr-3.5 py-1.5 rounded-xl border border-slate-200/70 hover:border-brand-orange/40 transition-all group cursor-pointer"
                  title="View your profile"
                >
                  <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-orange to-brand-orange-light text-white font-extrabold text-xs flex items-center justify-center shadow-sm">
                    {initials}
                  </span>
                  <span className="text-slate-700 group-hover:text-brand-orange font-bold text-sm transition-colors max-w-[120px] truncate">
                    {firstName}
                  </span>
                </button>
                <button
                  onClick={logout}
                  className="bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold text-sm sm:text-base px-5 py-2.5 rounded-xl shadow-glow-orange hover:shadow-glow-orange-lg flex items-center gap-2 group transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={onAuthLaunch}
                  className="text-slate-700 hover:text-brand-orange font-semibold text-sm sm:text-base transition-colors duration-200 px-4 py-2 cursor-pointer"
                >
                  Login
                </button>
                <button
                  onClick={onAuthLaunch}
                  className="bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold text-sm sm:text-base px-5 py-2.5 rounded-xl shadow-glow-orange hover:shadow-glow-orange-lg flex items-center gap-2 group transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:text-brand-orange hover:bg-slate-100 transition-colors"
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden border-t border-brand-slate-border bg-white"
          >
            <div className="px-4 pt-2 pb-6 space-y-3 shadow-lg">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-slate-700 hover:text-brand-orange hover:bg-brand-slate font-medium text-base transition-all duration-200"
                >
                  {link.name}
                </a>
              ))}
              <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
                {isRegistered ? (
                  <>
                    <button
                      onClick={() => { setIsOpen(false); onProfileLaunch(); }}
                      className="w-full flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-orange-50 border border-slate-200/70 hover:border-brand-orange/30 transition-all text-left cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-orange to-brand-orange-light text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                        {initials}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-extrabold text-sm text-slate-800 truncate">
                          {user?.name || 'My Profile'}
                        </span>
                        <span className="block text-xs text-slate-500 font-medium truncate">
                          {user?.email || 'View personal details'}
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-brand-orange shrink-0" />
                    </button>
                    <button
                      onClick={() => { setIsOpen(false); logout(); }}
                      className="w-full text-center bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold py-2.5 rounded-xl shadow-glow-orange flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={() => { setIsOpen(false); onAuthLaunch(); }}
                      className="w-full text-center py-2.5 font-semibold text-slate-700 hover:text-brand-orange hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                    >
                      Login
                    </button>
                    <button
                      onClick={() => { setIsOpen(false); onAuthLaunch(); }}
                      className="w-full text-center bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold py-2.5 rounded-xl shadow-glow-orange flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Get Started
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

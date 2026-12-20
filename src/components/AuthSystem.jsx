import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, ShieldCheck, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { cn } from '../utils/cn';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export default function AuthSystem({ onExit }) {
  // Navigation States: 'login' or 'register'
  const [view, setView] = useState('register');
  
  // Form Field States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Password Visibility States
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmNewPass, setShowConfirmNewPass] = useState(false);

  // Modal Open/Close States
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: Email check, 2: OTP & New Password

  // Form Validation & Success Messages
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // OTP Verification Chaining States
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const otpRefs = useRef([]);
  const [resendTimer, setResendTimer] = useState(45);
  const resendIntervalRef = useRef(null);

  // Forgot Password Recovery OTP States
  const [forgotOtpDigits, setForgotOtpDigits] = useState(['', '', '', '', '', '']);
  const forgotOtpRefs = useRef([]);
  const [forgotEmail, setForgotEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Left panel testimonial slides
  const testimonials = [
    {
      text: "GovExam Prep's mock tests felt exactly like the real SSC CGL paper. Highly recommended!",
      author: "Aditya Sharma, SSC CGL Rank 142",
      badge: "UPSC & SSC"
    },
    {
      text: "The data-driven insights showed me exactly where I was weak in Quant. Cracked Banking PO!",
      author: "Neha Reddy, SBI PO Aspirant",
      badge: "IBPS PO"
    }
  ];
  const [testiIdx, setTestiIdx] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setTestiIdx(prev => (prev + 1) % testimonials.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // OTP Countdown Timer Logic
  useEffect(() => {
    if (showOtpModal && resendTimer > 0) {
      resendIntervalRef.current = setInterval(() => {
        setResendTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(resendIntervalRef.current);
  }, [showOtpModal, resendTimer]);

  const startResendTimer = () => {
    setResendTimer(45);
  };

  // OTP Focus Chaining Event Helpers
  const handleOtpChange = (val, i, isForgot = false) => {
    const digits = isForgot ? [...forgotOtpDigits] : [...otpDigits];
    const refs = isForgot ? forgotOtpRefs : otpRefs;
    const setter = isForgot ? setForgotOtpDigits : setOtpDigits;

    // Filter out non-numeric values
    const numVal = val.replace(/[^0-9]/g, '');
    digits[i] = numVal;
    setter(digits);

    // Chain focus forward
    if (numVal && i < 5) {
      refs.current[i + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e, i, isForgot = false) => {
    const digits = isForgot ? [...forgotOtpDigits] : [...otpDigits];
    const refs = isForgot ? forgotOtpRefs : otpRefs;
    const setter = isForgot ? setForgotOtpDigits : setOtpDigits;

    // Chain focus backward on Backspace
    if (e.key === 'Backspace') {
      if (!digits[i] && i > 0) {
        refs.current[i - 1]?.focus();
      } else {
        digits[i] = '';
        setter(digits);
      }
    }
  };

  // Forms Submissions
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    
    if (!name || !email || !password || !confirmPassword) {
      setErrorMsg('All fields are required.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!data.success) {
        setErrorMsg(data.message || 'Registration failed.');
        return;
      }

      // Trigger OTP modal verification
      setOtpDigits(['', '', '', '', '', '']);
      startResendTimer();
      setShowOtpModal(true);
    } catch (err) {
      setErrorMsg('Could not connect to auth server. Please verify backend is running.');
    }
  };

  const handleVerifyRegister = async (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < 6) {
      setErrorMsg('Please enter the full 6-digit verification code.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: code }),
      });
      const data = await res.json();
      if (!data.success) {
        setErrorMsg(data.message || 'Verification failed.');
        return;
      }

      // Save JWT Token and user profile data
      localStorage.setItem('gep_token', data.token);
      if (data.user) {
        localStorage.setItem('gep_user', JSON.stringify(data.user));
      }

      setShowOtpModal(false);
      setSuccessMsg('Account verified successfully! Welcome to GovExam Prep.');
      setTimeout(() => {
        setSuccessMsg('');
        onExit(data.user || null); // Navigate to homepage with user data
      }, 2000);
    } catch (err) {
      setErrorMsg('Server connection failed during verification.');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!loginEmail || !loginPassword) {
      setErrorMsg('Please fill in all details.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!data.success) {
        setErrorMsg(data.message || 'Login failed.');
        return;
      }

      localStorage.setItem('gep_token', data.token);
      if (data.user) {
        localStorage.setItem('gep_user', JSON.stringify(data.user));
      }

      setSuccessMsg('Logged in successfully!');
      setTimeout(() => {
        setSuccessMsg('');
        onExit(data.user || null);
      }, 1500);
    } catch (err) {
      setErrorMsg('Could not connect to auth server.');
    }
  };

  const handleForgotRequest = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!forgotEmail) {
      setErrorMsg('Please enter your email.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = await res.json();
      if (!data.success) {
        setErrorMsg(data.message || 'Reset request failed.');
        return;
      }

      setForgotOtpDigits(['', '', '', '', '', '']);
      setForgotStep(2);
    } catch (err) {
      setErrorMsg('Server connection failed.');
    }
  };

  const handleForgotReset = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const code = forgotOtpDigits.join('');
    if (code.length < 6) {
      setErrorMsg('Please enter the full 6-digit reset code.');
      return;
    }
    if (!newPassword || !confirmNewPassword) {
      setErrorMsg('Please enter your new password.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail, otp: code, newPassword }),
      });
      const data = await res.json();
      if (!data.success) {
        setErrorMsg(data.message || 'Password reset failed.');
        return;
      }

      setShowForgotModal(false);
      setSuccessMsg('Password updated successfully! You can now log in.');
      setView('login');
      setLoginEmail(forgotEmail);
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg('Server connection failed.');
    }
  };

  const triggerForgotModal = () => {
    setErrorMsg('');
    setForgotStep(1);
    setForgotEmail('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowForgotModal(true);
  };

  return (
    <div className="min-h-screen bg-brand-slate text-brand-charcoal flex items-center justify-center p-0 md:p-6 lg:p-12 relative overflow-hidden select-none">
      
      {/* Dynamic Success Alert toast */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 16 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-2xl shadow-xl z-50 flex items-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{successMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container Card (Registers split view) */}
      <div className="bg-white md:rounded-3xl shadow-xl overflow-hidden max-w-5xl w-full min-h-screen md:min-h-[600px] grid grid-cols-1 md:grid-cols-12 relative">
        
        {/* CLOSE BACK BUTTON */}
        <button
          onClick={() => onExit(null)}
          className="absolute top-4 right-4 z-40 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 p-2.5 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        {/* LEFT PANEL: DESKTOP BRANDING (Columns: 5) */}
        <div className="hidden md:flex md:col-span-5 bg-gradient-to-br from-brand-orange-hover via-brand-orange to-amber-500 p-8 flex-col justify-between relative text-white select-none overflow-hidden">
          
          {/* Subtle background glow graphics */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_60%)] pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          {/* Top Brand Logo */}
          <div className="flex items-center gap-2 relative z-10">
            <div className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/20">
              <span className="font-extrabold text-sm text-white">GEP</span>
            </div>
            <span className="font-extrabold tracking-tight text-sm uppercase">GovExam Prep</span>
          </div>

          {/* Center Badges & Copy */}
          <div className="space-y-6 my-auto pt-12 relative z-10">
            <div className="space-y-2">
              <span className="bg-white/15 backdrop-blur-md text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-1 rounded-full border border-white/15 inline-block">
                Join 50k+ Aspirants
              </span>
              <h2 className="font-extrabold text-2xl lg:text-3xl leading-tight">
                Your Gate to Government Services
              </h2>
            </div>

            <p className="text-white/85 text-xs lg:text-sm font-semibold leading-relaxed">
              Unlock daily free quizzes, curated study notes, performance indicators, and full-length exam formats.
            </p>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-extrabold uppercase tracking-wide text-white/90">Instant Mock Test Access Enabled</span>
            </div>
          </div>

          {/* Bottom Dynamic Testimonial Slide */}
          <div className="border-t border-white/15 pt-6 relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={testiIdx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
                className="space-y-2"
              >
                <p className="italic text-xs font-semibold text-white/90 leading-relaxed">
                  "{testimonials[testiIdx].text}"
                </p>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold">{testimonials[testiIdx].author}</span>
                  <span className="bg-white/10 px-2 py-0.5 rounded uppercase font-bold text-[8px]">
                    {testimonials[testiIdx].badge}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

        </div>

        {/* RIGHT PANEL: FORM CONTAINER (Columns: 7) */}
        <div className="col-span-12 md:col-span-7 p-6 sm:p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-white">
          <div className="max-w-md w-full mx-auto space-y-8">
            
            {/* Header Title */}
            <div className="space-y-2 text-center md:text-left">
              <h3 className="font-extrabold text-2xl lg:text-3xl tracking-tight text-slate-900">
                {view === 'register' ? 'Create Your Account' : 'Welcome Back'}
              </h3>
              <p className="text-slate-400 font-semibold text-xs sm:text-sm">
                {view === 'register' 
                  ? 'Start practicing for UPSC, SSC & Bank exams.' 
                  : 'Practicing regularly is the secret to clearing exams.'}
              </p>
            </div>

            {/* Error Message Box */}
            {errorMsg && (
              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 flex items-start gap-2.5 text-rose-600 font-bold text-xs">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Dynamic Form fields */}
            {view === 'register' ? (
              // 1. REGISTER FORM VIEW
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="e.g. Rahul Verma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      placeholder="rahul@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                    />
                  </div>
                </div>

                {/* Password fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        placeholder="••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-10 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type={showConfirmPass ? 'text' : 'password'}
                        placeholder="••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-10 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPass(!showConfirmPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Primary Action Button */}
                <button
                  type="submit"
                  className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-glow-orange hover:shadow-glow-orange-lg transition-all mt-4 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Footer helpers */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs font-semibold text-slate-500 pt-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setView('login')}
                    className="text-brand-orange hover:text-brand-orange-hover font-bold hover:underline cursor-pointer"
                  >
                    Already have an account? Log in
                  </button>
                  <button
                    type="button"
                    onClick={triggerForgotModal}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

              </form>
            ) : (
              // 2. LOGIN FORM VIEW
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                
                {/* Email Address */}
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      placeholder="rahul@example.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type={showLoginPass ? 'text' : 'password'}
                      placeholder="••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-10 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPass(!showLoginPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Primary Action Button */}
                <button
                  type="submit"
                  className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-glow-orange hover:shadow-glow-orange-lg transition-all mt-4 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Log In</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Footer helpers */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs font-semibold text-slate-500 pt-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setView('register')}
                    className="text-brand-orange hover:text-brand-orange-hover font-bold hover:underline cursor-pointer"
                  >
                    Don't have an account? Sign up
                  </button>
                  <button
                    type="button"
                    onClick={triggerForgotModal}
                    className="text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>

      </div>

      {/* MODAL 1: OTP EMAIL VERIFICATION MODAL */}
      <AnimatePresence>
        {showOtpModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Blur Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowOtpModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 max-w-md w-full relative z-10 text-center space-y-6"
            >
              
              {/* Header Badge */}
              <div className="w-16 h-16 rounded-full bg-orange-50 border border-brand-orange/20 text-brand-orange flex items-center justify-center mx-auto shadow-glow-orange">
                <ShieldCheck className="w-8 h-8" />
              </div>

              {/* Title & Subtext */}
              <div className="space-y-2">
                <h3 className="font-extrabold text-slate-900 text-xl sm:text-2xl">Verify Your Email</h3>
                <p className="text-slate-500 font-semibold text-xs sm:text-sm">
                  We sent a 6-digit code to <span className="font-extrabold text-slate-800 break-all">{email}</span>
                </p>
              </div>

              {/* Verify OTP Form */}
              <form onSubmit={handleVerifyRegister} className="space-y-6">
                
                {/* 6 Auto-focusing Input Boxes */}
                <div className="flex justify-center gap-2.5 sm:gap-3.5">
                  {otpDigits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => (otpRefs.current[i] = el)}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(e.target.value, i, false)}
                      onKeyDown={(e) => handleOtpKeyDown(e, i, false)}
                      className="w-11 h-12 sm:w-12 sm:h-14 bg-slate-50 focus:bg-white border-2 border-slate-200 focus:border-brand-orange rounded-xl text-center font-extrabold text-lg sm:text-xl transition-all focus:outline-none"
                    />
                  ))}
                </div>

                {/* Countdown & Resend Code */}
                <div className="text-xs font-semibold text-slate-500">
                  {resendTimer > 0 ? (
                    <span>Resend OTP in <span className="font-extrabold font-mono text-slate-700">0:{resendTimer.toString().padStart(2, '0')}</span></span>
                  ) : (
                    <button
                      type="button"
                      onClick={startResendTimer}
                      className="text-brand-orange hover:text-brand-orange-hover font-extrabold hover:underline cursor-pointer"
                    >
                      Resend Code
                    </button>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-3 pt-2">
                  <button
                    type="submit"
                    className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-glow-orange cursor-pointer"
                  >
                    Verify & Register
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOtpModal(false)}
                    className="w-full border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-bold text-xs py-3.5 rounded-2xl cursor-pointer"
                  >
                    Change Email / Cancel
                  </button>
                </div>

              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: FORGOT PASSWORD MODAL */}
      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Blur Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForgotModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 max-w-md w-full relative z-10 text-center space-y-6"
            >
              
              {/* Close Button */}
              <button
                onClick={() => setShowForgotModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-50 cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>

              {/* Title & Icons */}
              <div className="w-16 h-16 rounded-full bg-orange-50 border border-brand-orange/20 text-brand-orange flex items-center justify-center mx-auto shadow-glow-orange">
                <Lock className="w-8 h-8" />
              </div>

              {/* STEP 1: REQUEST RESET LINK/CODE */}
              {forgotStep === 1 ? (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="font-extrabold text-slate-900 text-xl sm:text-2xl">Reset Your Password</h3>
                    <p className="text-slate-500 font-semibold text-xs sm:text-sm">
                      Enter your registered email to receive a password reset code.
                    </p>
                  </div>

                  <form onSubmit={handleForgotRequest} className="space-y-4">
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="email"
                          placeholder="rahul@example.com"
                          required
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-glow-orange cursor-pointer"
                    >
                      Send Reset Code
                    </button>
                  </form>
                </div>
              ) : (
                // STEP 2: VERIFY OTP AND SET NEW PASSWORD
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="font-extrabold text-slate-900 text-xl sm:text-2xl">Update Password</h3>
                    <p className="text-slate-500 font-semibold text-xs sm:text-sm">
                      We sent a reset code to <span className="font-extrabold text-slate-800 break-all">{forgotEmail}</span>. Enter code and new password.
                    </p>
                  </div>

                  <form onSubmit={handleForgotReset} className="space-y-4 text-left">
                    
                    {/* 6 Auto-focusing OTP inputs */}
                    <div className="space-y-1 text-center">
                      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">6-Digit Reset Code</label>
                      <div className="flex justify-center gap-2 sm:gap-2.5 pt-1">
                        {forgotOtpDigits.map((digit, i) => (
                          <input
                            key={i}
                            ref={(el) => (forgotOtpRefs.current[i] = el)}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpChange(e.target.value, i, true)}
                            onKeyDown={(e) => handleOtpKeyDown(e, i, true)}
                            className="w-10 h-11 bg-slate-50 focus:bg-white border-2 border-slate-200 focus:border-brand-orange rounded-xl text-center font-extrabold text-base transition-all focus:outline-none"
                          />
                        ))}
                      </div>
                    </div>

                    {/* New Password */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type={showNewPass ? 'text' : 'password'}
                          placeholder="••••••"
                          required
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-10 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPass(!showNewPass)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm New Password */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Confirm New Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type={showConfirmNewPass ? 'text' : 'password'}
                          placeholder="••••••"
                          required
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-10 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmNewPass(!showConfirmNewPass)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showConfirmNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-glow-orange mt-2 cursor-pointer"
                    >
                      Update Password & Login
                    </button>
                  </form>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

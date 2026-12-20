import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  GraduationCap,
  Target,
  ShieldCheck,
  Edit3,
  Save,
  X,
  CheckCircle2,
  AlertCircle,
  LogOut,
  RefreshCw,
  BookOpen,
  Clock,
  Sparkles,
  FileText,
  Users,
} from 'lucide-react';
import { useStudyReminder } from '../context/StudyReminderContext';

const EXAM_OPTIONS = [
  'UPSC Civil Services',
  'SSC CGL',
  'SSC CHSL',
  'IBPS PO / Clerk',
  'SBI PO / Clerk',
  'Railways (RRB NTPC / Group D)',
  'State PSC',
  'Defence (CDS / NDA / AFCAT)',
  'Teaching (CTET / TET)',
  'Other Government Exam',
];

const EDUCATION_OPTIONS = [
  'High School (10th)',
  'Intermediate (12th)',
  'Diploma',
  'Graduate (Bachelor\'s Degree)',
  'Post Graduate (Master\'s Degree)',
  'Doctorate (PhD)',
  'Other',
];

const GENDER_OPTIONS = [
  { value: '', label: 'Select gender' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const GENDER_LABELS = {
  male: 'Male',
  female: 'Female',
  other: 'Other',
  prefer_not_to_say: 'Prefer not to say',
};

const getInitials = (name) => {
  if (!name || typeof name !== 'string') return 'A';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const formatDate = (value, fallback = 'Not available') => {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatDob = (dob) => {
  if (!dob) return '';
  const parts = dob.split('-');
  if (parts.length !== 3) return dob;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return dob;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const createFormState = (user) => ({
  name: user?.name || '',
  phone: user?.phone || '',
  dob: user?.dob || '',
  gender: user?.gender || '',
  city: user?.city || '',
  state: user?.state || '',
  targetExam: user?.targetExam || '',
  education: user?.education || '',
  bio: user?.bio || '',
});

function InfoTile({ icon: Icon, label, value, placeholder = 'Not added yet', badge = null, fullWidth = false }) {
  const hasValue = Boolean(value && String(value).trim());
  return (
    <div
      className={`bg-slate-50 rounded-2xl p-4 border border-slate-100 hover:border-brand-orange/25 transition-colors ${
        fullWidth ? 'sm:col-span-2' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
          <Icon className="w-3.5 h-3.5 text-brand-orange" />
          <span>{label}</span>
        </div>
        {badge}
      </div>
      <div
        className={`mt-2 text-sm font-bold break-words ${
          hasValue ? 'text-slate-800' : 'text-slate-400 italic font-semibold'
        }`}
      >
        {hasValue ? value : placeholder}
      </div>
    </div>
  );
}

export default function UserProfile({ onExit }) {
  const { user, isLoadingProfile, refreshProfile, updateUserProfile, logout } = useStudyReminder();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(() => createFormState(user));
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Keep form synced whenever latest profile loads from server
  useEffect(() => {
    if (!isEditing) {
      setFormData(createFormState(user));
    }
  }, [user, isEditing]);

  // Refresh latest data once when opening the profile page
  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const completion = useMemo(() => {
    const fields = [
      user?.name,
      user?.phone,
      user?.dob,
      user?.gender,
      user?.city,
      user?.state,
      user?.targetExam,
      user?.education,
      user?.bio,
    ];
    const filled = fields.filter((val) => Boolean(val && String(val).trim())).length;
    const total = fields.length;
    const percent = Math.round((filled / total) * 100);
    return { filled, total, percent };
  }, [user]);

  const showToast = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleStartEdit = () => {
    setErrorMsg('');
    setFormData(createFormState(user));
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setErrorMsg('');
    setFormData(createFormState(user));
    setIsEditing(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.name.trim()) {
      setErrorMsg('Full name is required.');
      return;
    }

    if (formData.phone.trim() && !/^[+\d\s\-()]{7,20}$/.test(formData.phone.trim())) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }

    if (formData.bio.trim().length > 300) {
      setErrorMsg('Bio must be 300 characters or fewer.');
      return;
    }

    setIsSaving(true);
    const result = await updateUserProfile({
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      dob: formData.dob.trim(),
      gender: formData.gender,
      city: formData.city.trim(),
      state: formData.state.trim(),
      targetExam: formData.targetExam.trim(),
      education: formData.education.trim(),
      bio: formData.bio.trim(),
    });
    setIsSaving(false);

    if (!result.success) {
      setErrorMsg(result.message || 'Could not save your profile changes.');
      return;
    }

    setIsEditing(false);
    showToast('Your personal profile has been updated!');
  };

  const handleRefresh = async () => {
    setErrorMsg('');
    setIsRefreshing(true);
    const result = await refreshProfile();
    setIsRefreshing(false);

    if (!result.success) {
      setErrorMsg(result.message || 'Could not refresh profile data.');
      return;
    }
    showToast('Profile data refreshed.');
  };

  const handleLogout = () => {
    logout();
    onExit();
  };

  const roleLabel = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'Student';
  const displayName = user?.name || 'Aspirant';
  const displayEmail = user?.email || 'No email linked';
  const locationText = [user?.city, user?.state].filter(Boolean).join(', ');

  return (
    <div className="min-h-screen bg-brand-slate text-brand-charcoal grid-bg-pattern relative overflow-x-hidden selection:bg-brand-orange selection:text-white">
      {/* Decorative Radial Glow Backgrounds matching Hero */}
      <div className="absolute inset-0 grid-bg-radial pointer-events-none z-0" />
      <div className="absolute top-20 -left-24 w-96 h-96 rounded-full bg-brand-orange/10 blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-20 -right-24 w-[420px] h-[420px] rounded-full bg-brand-orange-light/10 blur-[140px] pointer-events-none z-0" />

      {/* Success Toast matching AuthSystem */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 16 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-2xl shadow-xl z-50 flex items-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{successMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Navigation Header */}
      <header className="sticky top-0 left-0 w-full z-40 glass-panel shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={onExit}
              className="flex items-center gap-2 text-slate-600 hover:text-brand-orange font-bold text-sm bg-white hover:bg-orange-50/70 border border-slate-200 hover:border-brand-orange/30 px-3.5 py-2 rounded-xl transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Home</span>
            </button>

            <div className="hidden sm:flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-orange to-brand-orange-light flex items-center justify-center text-white shadow-glow-orange">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-brand-charcoal">
                GovExam <span className="text-brand-orange">Prep</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || isLoadingProfile}
              className="flex items-center gap-1.5 text-slate-600 hover:text-brand-orange bg-white border border-slate-200 hover:border-brand-orange/30 font-bold text-xs sm:text-sm px-3 py-2 rounded-xl transition-all cursor-pointer disabled:opacity-60"
              title="Refresh profile from server"
            >
              <RefreshCw className={`w-4 h-4 ${(isRefreshing || isLoadingProfile) ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Refresh</span>
            </button>
            <button
              onClick={handleLogout}
              className="bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-glow-orange hover:shadow-glow-orange-lg flex items-center gap-2 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 relative z-10">
        {/* Profile Banner Card (matches AuthSystem branding panel) */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="bg-gradient-to-br from-brand-orange-hover via-brand-orange to-amber-500 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.2),transparent_55%)] pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-white/10 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
              {/* Avatar Initials Circle */}
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white text-brand-orange font-extrabold text-2xl sm:text-3xl flex items-center justify-center shadow-xl border-4 border-white/40 shrink-0">
                {getInitials(user?.name)}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="bg-white/20 backdrop-blur-md text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-1 rounded-full border border-white/20">
                    {roleLabel} Account
                  </span>
                  {user?.isVerified ? (
                    <span className="bg-emerald-500/90 text-white text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified
                    </span>
                  ) : (
                    <span className="bg-white/20 text-white text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-1 rounded-full">
                      Pending Verification
                    </span>
                  )}
                  {user?.targetExam && (
                    <span className="bg-slate-900/20 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1 border border-white/15">
                      <Target className="w-3 h-3" />
                      {user.targetExam}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{displayName}</h1>

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-white/90 text-xs sm:text-sm font-semibold">
                  <span className="inline-flex items-center gap-1.5 break-all">
                    <Mail className="w-4 h-4 shrink-0" />
                    {displayEmail}
                  </span>
                  {locationText && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 shrink-0" />
                      {locationText}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center md:justify-end gap-3 shrink-0">
              {isEditing ? (
                <button
                  onClick={handleCancelEdit}
                  className="bg-white/15 hover:bg-white/25 text-white border border-white/30 font-bold text-sm px-5 py-2.5 rounded-2xl flex items-center gap-2 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
              ) : (
                <button
                  onClick={handleStartEdit}
                  className="bg-white hover:bg-orange-50 text-brand-orange font-extrabold text-sm px-5 py-3 rounded-2xl shadow-lg flex items-center gap-2 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>
          </div>

          {/* Profile Completion Bar */}
          <div className="relative z-10 mt-6 bg-white/15 backdrop-blur-md border border-white/20 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-4 text-xs sm:text-sm font-bold mb-2">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Profile Completion ({completion.filled}/{completion.total} details added)
              </span>
              <span>{completion.percent}%</span>
            </div>
            <div className="w-full h-2.5 bg-white/25 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completion.percent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="h-full bg-white rounded-full shadow-sm"
              />
            </div>
          </div>
        </motion.section>

        {/* Error Message Box matching AuthSystem */}
        {errorMsg && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start justify-between gap-3 text-rose-600 font-bold text-xs sm:text-sm">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button onClick={() => setErrorMsg('')} className="text-rose-400 hover:text-rose-600 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Quick Personal Summary Cards */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: 'easeOut' }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex items-center gap-4 hover-glow">
            <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-brand-orange/20 text-brand-orange flex items-center justify-center shrink-0">
              <Target className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Target Exam</div>
              <div className="text-sm sm:text-base font-extrabold text-slate-800 truncate">
                {user?.targetExam || 'Not selected yet'}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex items-center gap-4 hover-glow">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200/70 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Account Status</div>
              <div className="text-sm sm:text-base font-extrabold text-slate-800">
                {user?.isVerified ? 'Email Verified' : 'Verification Pending'}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 flex items-center gap-4 hover-glow">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200/70 text-blue-600 flex items-center justify-center shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">Member Since</div>
              <div className="text-sm sm:text-base font-extrabold text-slate-800">
                {formatDate(user?.createdAt, 'Recently joined')}
              </div>
            </div>
          </div>
        </motion.section>

        {/* Two-Column Personal Data Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Personal Information Card */}
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: 'easeOut' }}
            className="lg:col-span-8 bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-orange-50 border border-brand-orange/20 text-brand-orange flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-extrabold text-lg sm:text-xl text-slate-900">Personal Data</h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                    {isEditing
                      ? 'Update your personal details and save changes.'
                      : 'Your saved personal information and exam preferences.'}
                  </p>
                </div>
              </div>

              {!isEditing && (
                <button
                  onClick={handleStartEdit}
                  className="text-brand-orange hover:text-brand-orange-hover bg-orange-50 hover:bg-orange-100/80 border border-brand-orange/20 font-bold text-xs sm:text-sm px-4 py-2 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Details</span>
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        placeholder="e.g. Rahul Verma"
                        required
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                      />
                    </div>
                  </div>

                  {/* Email (Read-only) */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                      Email Address (Verified)
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        value={displayEmail}
                        disabled
                        className="w-full bg-slate-100 border-2 border-slate-100 pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm text-slate-500 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                      />
                    </div>
                  </div>

                  {/* Date of Birth */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                      Date of Birth
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <input
                        type="date"
                        value={formData.dob}
                        onChange={(e) => handleFieldChange('dob', e.target.value)}
                        max={new Date().toISOString().split('T')[0]}
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Gender */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                      Gender
                    </label>
                    <div className="relative">
                      <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <select
                        value={formData.gender}
                        onChange={(e) => handleFieldChange('gender', e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none"
                      >
                        {GENDER_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Target Exam */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                      Target Exam
                    </label>
                    <div className="relative">
                      <Target className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <select
                        value={formData.targetExam}
                        onChange={(e) => handleFieldChange('targetExam', e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none"
                      >
                        <option value="">Select target exam</option>
                        {EXAM_OPTIONS.map((exam) => (
                          <option key={exam} value={exam}>
                            {exam}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* City */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                      City
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => handleFieldChange('city', e.target.value)}
                        placeholder="e.g. Jaipur"
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                      />
                    </div>
                  </div>

                  {/* State */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                      State
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={formData.state}
                        onChange={(e) => handleFieldChange('state', e.target.value)}
                        placeholder="e.g. Rajasthan"
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300"
                      />
                    </div>
                  </div>

                  {/* Education */}
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                      Education Qualification
                    </label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <select
                        value={formData.education}
                        onChange={(e) => handleFieldChange('education', e.target.value)}
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none"
                      >
                        <option value="">Select qualification</option>
                        {EDUCATION_OPTIONS.map((edu) => (
                          <option key={edu} value={edu}>
                            {edu}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Bio / Study Goal */}
                  <div className="space-y-1 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">
                        Bio / Preparation Goal
                      </label>
                      <span className="text-[10px] font-bold text-slate-400">
                        {formData.bio.length}/300
                      </span>
                    </div>
                    <div className="relative">
                      <FileText className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <textarea
                        rows={3}
                        maxLength={300}
                        value={formData.bio}
                        onChange={(e) => handleFieldChange('bio', e.target.value)}
                        placeholder="Share your exam goals or preparation focus..."
                        className="w-full bg-slate-50 focus:bg-white border-2 border-slate-100 focus:border-brand-orange pl-10 pr-4 py-3 rounded-2xl font-semibold text-sm transition-all focus:outline-none placeholder:text-slate-300 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Save / Cancel Controls */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="w-full sm:w-auto border-2 border-slate-200 hover:border-slate-300 text-slate-600 font-bold text-sm px-6 py-3 rounded-2xl transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full sm:w-auto bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-sm px-6 py-3 rounded-2xl shadow-glow-orange hover:shadow-glow-orange-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isSaving ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoTile icon={User} label="Full Name" value={user?.name} />
                <InfoTile
                  icon={Mail}
                  label="Email Address"
                  value={user?.email}
                  badge={
                    user?.isVerified ? (
                      <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    ) : null
                  }
                />
                <InfoTile icon={Phone} label="Phone Number" value={user?.phone} />
                <InfoTile icon={Calendar} label="Date of Birth" value={formatDob(user?.dob)} />
                <InfoTile icon={Users} label="Gender" value={GENDER_LABELS[user?.gender] || ''} />
                <InfoTile icon={Target} label="Target Exam" value={user?.targetExam} />
                <InfoTile icon={MapPin} label="City" value={user?.city} />
                <InfoTile icon={MapPin} label="State" value={user?.state} />
                <InfoTile
                  icon={GraduationCap}
                  label="Education Qualification"
                  value={user?.education}
                  fullWidth
                />
                <InfoTile
                  icon={FileText}
                  label="Bio / Preparation Goal"
                  value={user?.bio}
                  placeholder="Add a short bio or your target exam goal..."
                  fullWidth
                />
              </div>
            )}
          </motion.section>

          {/* Right: Account Overview & Actions */}
          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2, ease: 'easeOut' }}
            className="lg:col-span-4 space-y-6"
          >
            {/* Account Metadata Card */}
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-brand-orange" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Account Details</h3>
                  <p className="text-xs text-slate-500 font-semibold">Security & membership info</p>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                  <span className="text-slate-500 font-semibold">Role</span>
                  <span className="font-extrabold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg text-xs">
                    {roleLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                  <span className="text-slate-500 font-semibold">Email Verified</span>
                  <span
                    className={`font-extrabold text-xs px-2.5 py-1 rounded-lg ${
                      user?.isVerified
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-amber-50 text-amber-600'
                    }`}
                  >
                    {user?.isVerified ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-slate-100">
                  <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Joined On
                  </span>
                  <span className="font-bold text-slate-800">{formatDate(user?.createdAt)}</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-slate-500 font-semibold flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Last Updated
                  </span>
                  <span className="font-bold text-slate-800">{formatDate(user?.updatedAt)}</span>
                </div>
              </div>
            </div>

            {/* Study CTA Card */}
            <div className="bg-slate-900 rounded-3xl shadow-xl border border-slate-800 p-6 text-white space-y-4">
              <div className="flex items-center gap-2 text-brand-orange text-xs font-extrabold uppercase tracking-wider">
                <BookOpen className="w-4 h-4" />
                <span>Ready to Practice?</span>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm font-medium leading-relaxed">
                Head back to the dashboard to explore trending topics and take full-length mock tests.
              </p>
              <div className="flex flex-col gap-2.5 pt-1">
                <button
                  onClick={onExit}
                  className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm py-3 rounded-2xl shadow-glow-orange transition-all cursor-pointer"
                >
                  Go to Practice Hub
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full bg-white/10 hover:bg-white/15 border border-white/10 text-slate-200 font-bold text-sm py-3 rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </motion.aside>
        </div>
      </main>
    </div>
  );
}

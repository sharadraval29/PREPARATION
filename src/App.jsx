import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TrendingTopics from './components/TrendingTopics';
import ExamCategories from './components/ExamCategories';
import ReviewsFooter from './components/ReviewsFooter';
import QuizEngine from './components/QuizEngine';
import AuthSystem from './components/AuthSystem';
import UserProfile from './components/UserProfile';
import { StudyReminderProvider, useStudyReminder } from './context/StudyReminderContext';
import { SoftReminderModal, HardLockModal } from './components/StudyModals';

function AppContent() {
  const [activeTestId, setActiveTestId] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const { gateAction, isRegistered, setIsRegistered, setUser } = useStudyReminder();

  const startTest = (testId) => {
    // Intercept test start using action gatekeeper
    gateAction(() => {
      setActiveTestId(testId || 1);
    });
  };

  const exitTest = () => {
    setActiveTestId(null);
  };

  const handleAuthSuccess = (authenticatedUser) => {
    if (authenticatedUser) {
      setUser(authenticatedUser);
      setIsRegistered(true);
    } else if (localStorage.getItem('gep_token')) {
      setIsRegistered(true);
    }
    setShowAuth(false);
  };

  if (activeTestId !== null) {
    return <QuizEngine onExit={exitTest} />;
  }

  if (showAuth) {
    return <AuthSystem onExit={handleAuthSuccess} />;
  }

  if (showProfile && isRegistered) {
    return <UserProfile onExit={() => setShowProfile(false)} />;
  }

  return (
    <div className="notranslate relative min-h-screen bg-brand-slate text-brand-charcoal selection:bg-brand-orange selection:text-white" translate="no">
      {/* Navbar Header */}
      <Navbar
        onAuthLaunch={() => setShowAuth(true)}
        onProfileLaunch={() => setShowProfile(true)}
      />

      {/* Hero Intro Section */}
      <Hero onStartTest={() => startTest(1)} />

      {/* Trending & Most Searched Topics */}
      <TrendingTopics onTopicClick={(topic) => gateAction(() => alert(`Topic preview unlocked: ${topic.title}. Full syllabus loading...`))} />

      {/* Exam Categories & Live Mock Tests */}
      <ExamCategories onStartTest={startTest} />

      {/* Testimonials & Footer */}
      <ReviewsFooter />

      {/* Global Background Timer Modals */}
      <SoftReminderModal onTriggerAuth={() => setShowAuth(true)} />
      <HardLockModal onTriggerAuth={() => setShowAuth(true)} />
    </div>
  );
}

export default function App() {
  return (
    <StudyReminderProvider>
      <AppContent />
    </StudyReminderProvider>
  );
}

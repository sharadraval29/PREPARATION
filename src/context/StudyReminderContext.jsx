import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const StudyReminderContext = createContext(null);

export function StudyReminderProvider({ children }) {
  const [timerCount, setTimerCount] = useState(0);
  const [isRegistered, setIsRegistered] = useState(false);
  const [hasReachedLimit, setHasReachedLimit] = useState(false);
  const [showSoftReminder, setShowSoftReminder] = useState(false);
  const [showHardLock, setShowHardLock] = useState(false);

  const timerRef = useRef(null);

  // Check for existing session token on mount
  useEffect(() => {
    const token = localStorage.getItem('gep_token');
    if (token) {
      setIsRegistered(true);
    }
  }, []);

  // Background study timer ticking every 1 second
  useEffect(() => {
    if (!isRegistered) {
      timerRef.current = setInterval(() => {
        setTimerCount(prev => {
          const nextVal = prev + 1;
          
          // Trigger soft reminder every 1 minute (60 seconds)
          if (nextVal % 60 === 0) {
            setShowSoftReminder(true);
            setHasReachedLimit(true); // Flag that user has studied for at least 1 minute
          }
          
          return nextVal;
        });
      }, 1000);
    } else {
      // Clear timer if user registers
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRegistered]);

  // Action gatekeeper helper function
  const gateAction = (callback) => {
    if (!isRegistered && hasReachedLimit) {
      setShowHardLock(true);
      return false; // Action blocked
    }
    if (callback) callback();
    return true; // Action allowed
  };

  // Logout utility
  const logout = () => {
    localStorage.removeItem('gep_token');
    setIsRegistered(false);
    setTimerCount(0);
    setHasReachedLimit(false);
    setShowSoftReminder(false);
    setShowHardLock(false);
  };

  return (
    <StudyReminderContext.Provider value={{
      timerCount,
      isRegistered,
      setIsRegistered,
      hasReachedLimit,
      showSoftReminder,
      setShowSoftReminder,
      showHardLock,
      setShowHardLock,
      gateAction,
      logout
    }}>
      {children}
    </StudyReminderContext.Provider>
  );
}

export function useStudyReminder() {
  const context = useContext(StudyReminderContext);
  if (!context) {
    throw new Error('useStudyReminder must be used within a StudyReminderProvider');
  }
  return context;
}

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const StudyReminderContext = createContext(null);

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('gep_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function StudyReminderProvider({ children }) {
  const [timerCount, setTimerCount] = useState(0);
  const [isRegistered, setIsRegistered] = useState(false);
  const [user, setUserState] = useState(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [hasReachedLimit, setHasReachedLimit] = useState(false);
  const [showSoftReminder, setShowSoftReminder] = useState(false);
  const [showHardLock, setShowHardLock] = useState(false);

  const timerRef = useRef(null);

  const persistUser = useCallback((nextUser) => {
    setUserState(nextUser);
    if (nextUser) {
      localStorage.setItem('gep_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('gep_user');
    }
  }, []);

  // Logout utility
  const logout = useCallback(() => {
    localStorage.removeItem('gep_token');
    localStorage.removeItem('gep_user');
    setUserState(null);
    setIsRegistered(false);
    setTimerCount(0);
    setHasReachedLimit(false);
    setShowSoftReminder(false);
    setShowHardLock(false);
  }, []);

  // Fetch latest profile from server using stored JWT
  const refreshProfile = useCallback(async () => {
    const token = localStorage.getItem('gep_token');
    if (!token) {
      return { success: false, message: 'No active session token.' };
    }

    setIsLoadingProfile(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();

      if (res.status === 401) {
        logout();
        return { success: false, message: data.message || 'Session expired. Please log in again.' };
      }

      if (!res.ok || !data.success) {
        return { success: false, message: data.message || 'Could not load profile.' };
      }

      persistUser(data.user);
      setIsRegistered(true);
      return { success: true, user: data.user };
    } catch {
      return { success: false, message: 'Could not connect to server to refresh profile.' };
    } finally {
      setIsLoadingProfile(false);
    }
  }, [logout, persistUser]);

  // Save updated personal data to server
  const updateUserProfile = useCallback(async (updates) => {
    const token = localStorage.getItem('gep_token');
    if (!token) {
      return { success: false, message: 'Please log in again to update your profile.' };
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();

      if (res.status === 401) {
        logout();
        return { success: false, message: data.message || 'Session expired. Please log in again.' };
      }

      if (!res.ok || !data.success) {
        return { success: false, message: data.message || 'Failed to update profile.' };
      }

      persistUser(data.user);
      return { success: true, user: data.user, message: data.message };
    } catch {
      return { success: false, message: 'Could not connect to server while saving changes.' };
    }
  }, [logout, persistUser]);

  // Check for existing session token on mount
  useEffect(() => {
    const token = localStorage.getItem('gep_token');
    if (token) {
      const cachedUser = readStoredUser();
      if (cachedUser) {
        setUserState(cachedUser);
      }
      setIsRegistered(true);
      refreshProfile();
    }
  }, [refreshProfile]);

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

  return (
    <StudyReminderContext.Provider value={{
      timerCount,
      isRegistered,
      setIsRegistered,
      user,
      setUser: persistUser,
      isLoadingProfile,
      refreshProfile,
      updateUserProfile,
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

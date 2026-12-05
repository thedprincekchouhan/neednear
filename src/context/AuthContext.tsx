import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase.ts';
import { apiRequest } from '../lib/api.ts';
import { NotificationItem, StudentVault, UserProfile } from '../types/neednear.ts';

interface AuthContextValue {
  firebaseUser: User | null;
  authReady: boolean;
  profile: UserProfile | null;
  vault: StudentVault | null;
  savedIds: string[];
  notifications: NotificationItem[];
  signingIn: boolean;
  signInWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  refreshSessionData: () => Promise<void>;
  setSavedIds: React.Dispatch<React.SetStateAction<string[]>>;
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  setVault: React.Dispatch<React.SetStateAction<StudentVault | null>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [vault, setVault] = useState<StudentVault | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const refreshSessionData = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      setVault(null);
      setSavedIds([]);
      setNotifications([]);
      return;
    }
    try {
      const data = await apiRequest<{
        profile: UserProfile;
        vault: StudentVault;
        savedIds: string[];
        notifications: NotificationItem[];
      }>('/api/me', { requireAuth: true });
      setProfile(data.profile);
      setVault(data.vault);
      setSavedIds(data.savedIds);
      setNotifications(data.notifications);
    } catch (err) {
      console.error('Failed to load authenticated profile:', err);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        await refreshSessionData();
      } else {
        setProfile(null);
        setVault(null);
        setSavedIds([]);
        setNotifications([]);
      }
    });
    return () => unsub();
  }, [refreshSessionData]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      setFirebaseUser(cred.user);
      await refreshSessionData();
      return cred.user;
    } finally {
      setSigningIn(false);
    }
  }, [refreshSessionData]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setVault(null);
    setSavedIds([]);
    setNotifications([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        authReady,
        profile,
        vault,
        savedIds,
        notifications,
        signingIn,
        signInWithGoogle,
        logout,
        refreshSessionData,
        setSavedIds,
        setNotifications,
        setProfile,
        setVault,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

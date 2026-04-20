// ─── AuthContext — manages Firebase auth state globally ──────────────────────
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { signUp, signIn, logOut, onAuthStateChanged } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true); // true until first auth check
  const [error,   setError]   = useState(null);

  // ── Listen to Firebase auth state changes ──────────────────────────────────
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseUser => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return unsubscribe; // cleanup on unmount
  }, []);

  // ── Actions (memoized with useCallback so references stay stable) ──────────
  const login = useCallback(async (email, password) => {
    setError(null);
    try {
      const u = await signIn(email, password);
      setUser(u);
      return u;
    } catch (err) {
      const msg = friendlyAuthError(err.code);
      setError(msg);
      throw new Error(msg);
    }
  }, []);

  const signup = useCallback(async (email, password, displayName) => {
    setError(null);
    try {
      const u = await signUp(email, password, displayName);
      setUser(u);
      return u;
    } catch (err) {
      const msg = friendlyAuthError(err.code);
      setError(msg);
      throw new Error(msg);
    }
  }, []);

  const logout = useCallback(async () => {
    await logOut();
    setUser(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = { user, loading, error, login, signup, logout, clearError };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for consuming AuthContext
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// ─── Helper: convert Firebase error codes to user-friendly messages ───────
function friendlyAuthError(code) {
  switch (code) {
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return '⚙️ Email/Password sign-in is not enabled in Firebase. Go to Firebase Console → Authentication → Sign-in methods → Enable Email/Password.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

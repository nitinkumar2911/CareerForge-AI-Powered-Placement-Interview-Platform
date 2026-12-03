import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();
const SAVED_ACCOUNTS_KEY = 'careerforge_saved_accounts';

const readSavedAccounts = () => {
  try {
    const raw = localStorage.getItem(SAVED_ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const toSavedAccountSummary = (accountUser) => ({
  id: accountUser.id || accountUser._id,
  name: accountUser.name || '',
  email: accountUser.email || '',
  role: accountUser.role || 'student',
  avatar: accountUser.avatar || '',
  title: accountUser.title || '',
  college: accountUser.college || '',
  companyName: accountUser.companyName || '',
  lastUsedAt: new Date().toISOString()
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('careerforge_token') || null);
  const [savedAccounts, setSavedAccounts] = useState(() => readSavedAccounts());
  const [loading, setLoading] = useState(true);

  const persistSavedAccount = (accountUser) => {
    if (!accountUser?.email) return;
    const summary = toSavedAccountSummary(accountUser);
    setSavedAccounts((prev) => {
      const filtered = prev.filter(
        (acc) => acc.email?.toLowerCase() !== summary.email.toLowerCase()
      );
      const next = [summary, ...filtered];
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(next));
      return next;
    });
  };

  const removeSavedAccount = (emailToRemove) => {
    if (!emailToRemove) return;
    setSavedAccounts((prev) => {
      const next = prev.filter(
        (acc) => acc.email?.toLowerCase() !== emailToRemove.toLowerCase()
      );
      if (next.length > 0) {
        localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(SAVED_ACCOUNTS_KEY);
      }
      return next;
    });
  };

  // Initialize and verify user on mount
  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data.user);
          localStorage.setItem('careerforge_user', JSON.stringify(res.data.user));
          persistSavedAccount(res.data.user);
        } catch (err) {
          console.error('Session expired or invalid:', err);
          localStorage.removeItem('careerforge_token');
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    fetchUser();
  }, [token]);

  // Step 1: Initiate login with email and password -> returns requireOtp
  const initiateLogin = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  };

  // Step 2: Verify 6-digit OTP code -> issues JWT token
  const verifyOtp = async (email, otp) => {
    const res = await api.post('/auth/verify-otp', { email, otp });
    const { token: receivedToken, user: receivedUser } = res.data;
    localStorage.setItem('careerforge_token', receivedToken);
    localStorage.setItem('careerforge_user', JSON.stringify(receivedUser));
    persistSavedAccount(receivedUser);
    setToken(receivedToken);
    setUser(receivedUser);
    return receivedUser;
  };

  // Resend OTP code for login
  const resendOtp = async (email) => {
    const res = await api.post('/auth/resend-otp', { email });
    return res.data;
  };

  // Step 1 for Registration: Submit details & dispatch OTP to respective mail
  const initiateRegister = async (userData) => {
    const res = await api.post('/auth/register', userData);
    return res.data;
  };

  // Step 2 for Registration: Verify OTP & activate account
  const verifyRegisterOtp = async (email, otp) => {
    const res = await api.post('/auth/verify-register-otp', { email, otp });
    const { token: receivedToken, user: receivedUser } = res.data;
    localStorage.setItem('careerforge_token', receivedToken);
    localStorage.setItem('careerforge_user', JSON.stringify(receivedUser));
    persistSavedAccount(receivedUser);
    setToken(receivedToken);
    setUser(receivedUser);
    return receivedUser;
  };

  // Resend OTP for registration
  const resendRegisterOtp = async (email) => {
    const res = await api.post('/auth/resend-register-otp', { email });
    return res.data;
  };

  // Admin Quick Access Trigger -> dispatches OTP to Producer
  const demoLogin = async (role) => {
    const res = await api.post('/auth/demo', { role });
    return res.data;
  };

  const register = async (userData) => {
    return await initiateRegister(userData);
  };

  // Sign Out: ends active session while preserving saved account/profile data for quick re-login
  const logout = () => {
    if (user) {
      localStorage.setItem('careerforge_user', JSON.stringify(user));
      persistSavedAccount(user);
    }
    localStorage.removeItem('careerforge_token');
    setToken(null);
    setUser(null);
  };

  // Remove Account: permanently deletes account on backend and clears all local credentials/tokens/cache
  const removeAccount = async () => {
    const currentEmail = user?.email;
    await api.delete('/auth/account');
    localStorage.removeItem('careerforge_token');
    localStorage.removeItem('careerforge_user');
    localStorage.removeItem('careerforge_speech_enabled');
    if (currentEmail) {
      removeSavedAccount(currentEmail);
    }
    setToken(null);
    setUser(null);
  };

  const updateUserProfile = async (updatedData) => {
    const res = await api.put('/auth/profile', updatedData);
    setUser(res.data.user);
    localStorage.setItem('careerforge_user', JSON.stringify(res.data.user));
    persistSavedAccount(res.data.user);
    return res.data.user;
  };

  // Forgot Password: Step 1 - Send reset OTP
  const forgotPassword = async (email) => {
    const res = await api.post('/auth/forgot-password', { email });
    return res.data;
  };

  // Forgot Password: Step 2 - Verify OTP & obtain resetToken
  const verifyResetOtp = async (email, otp) => {
    const res = await api.post('/auth/verify-reset-otp', { email, otp });
    return res.data;
  };

  // Forgot Password: Step 3 - Submit new password with resetToken
  const resetPassword = async (resetToken, newPassword) => {
    const res = await api.post('/auth/reset-password', { resetToken, newPassword });
    return res.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        savedAccounts,
        loading,
        initiateLogin,
        verifyOtp,
        resendOtp,
        forgotPassword,
        verifyResetOtp,
        resetPassword,
        initiateRegister,
        verifyRegisterOtp,
        resendRegisterOtp,
        demoLogin,
        register,
        logout,
        removeAccount,
        removeSavedAccount,
        updateUserProfile,
        isAuthenticated: !!user,
        isStudent: user?.role === 'student',
        isRecruiter: user?.role === 'recruiter',
        isAdmin: user?.role === 'admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

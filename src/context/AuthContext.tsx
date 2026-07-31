import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Notification } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isDarkMode: boolean;
  notifications: Notification[];
  unreadNotifCount: number;
  login: (email: string, pass: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  updateUser: (updated: User) => void;
  toggleDarkMode: () => void;
  refreshNotifications: () => Promise<void>;
  markNotificationsRead: () => Promise<void>;
  switchDemoRole: (role: 'student' | 'teacher' | 'admin') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('eduflex_token'));
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('eduflex_theme') === 'dark';
  });
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Dark mode effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('eduflex_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('eduflex_theme', 'light');
    }
  }, [isDarkMode]);

  // Load user on start or token change
  useEffect(() => {
    const initAuth = async () => {
      if (token) {
        try {
          const res = await api.getMe();
          setUser(res.user);
          await loadNotifications();
        } catch (err) {
          console.error('Session restore failed:', err);
          logout();
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const loadNotifications = async () => {
    try {
      const notifs = await api.getNotifications();
      setNotifications(notifs);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  const login = async (email: string, pass: string) => {
    const res = await api.login({ email, password: pass });
    localStorage.setItem('eduflex_token', res.token);
    setToken(res.token);
    setUser(res.user);
    await loadNotifications();
  };

  const register = async (data: any) => {
    const res = await api.register(data);
    localStorage.setItem('eduflex_token', res.token);
    setToken(res.token);
    setUser(res.user);
    await loadNotifications();
  };

  const logout = () => {
    localStorage.removeItem('eduflex_token');
    setToken(null);
    setUser(null);
    setNotifications([]);
  };

  const updateUser = (updated: User) => {
    setUser(updated);
  };

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  const markNotificationsRead = async () => {
    try {
      await api.markNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Error marking notifications read:', err);
    }
  };

  // Demo role switcher for smooth evaluation
  const switchDemoRole = async (role: 'student' | 'teacher' | 'admin') => {
    const credentials = {
      student: { email: 'student@edu.com', pass: 'password123' },
      teacher: { email: 'teacher@edu.com', pass: 'password123' },
      admin: { email: 'admin@edu.com', pass: 'password123' },
    };

    const target = credentials[role];
    if (target) {
      await login(target.email, target.pass);
    }
  };

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isDarkMode,
        notifications,
        unreadNotifCount,
        login,
        register,
        logout,
        updateUser,
        toggleDarkMode,
        refreshNotifications: loadNotifications,
        markNotificationsRead,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

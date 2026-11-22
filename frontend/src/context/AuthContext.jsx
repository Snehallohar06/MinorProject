import React, { createContext, useContext, useState, useEffect } from 'react';
import { CURRENT_USER_ROLES } from '../data/mockData';

const AuthContext = createContext();

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const TOKEN_STORAGE_KEY = 'visiontrack_token';
const USER_STORAGE_KEY = 'visiontrack_user';

export const DEMO_CREDENTIALS = [
  {
    roleId: 'admin',
    email: 'admin@mitvpu.ac.in',
    username: 'admin',
    password: 'password123',
    roleLabel: 'Administrator',
    description: 'Dr. Robert Vance • Full administrative privileges'
  },
  {
    roleId: 'staff',
    email: 'transport@mitvpu.ac.in',
    username: 'staff',
    password: 'password123',
    roleLabel: 'Transport Staff',
    description: 'Marcus Chen • Driver & route console (BUS-01)'
  },
  {
    roleId: 'parent',
    email: 'ananya.kulkarni@example.com',
    username: 'parent',
    password: 'password123',
    roleLabel: 'Parent / Guardian',
    description: 'Mrs. Ananya Kulkarni • Ward: Aryan Kulkarni'
  },
  {
    roleId: 'student',
    email: 'aryan.k@student.mitvpu.ac.in',
    username: 'MITVPU-2024-CSE-042',
    password: 'password123',
    roleLabel: 'University Student',
    description: 'Aryan Kulkarni • B.Tech CSE (3rd Year)'
  }
];

export const getRoleDefaultPath = (roleId) => {
  switch (roleId) {
    case 'admin':
      return '/admin';
    case 'staff':
      return '/staff';
    case 'parent':
      return '/parent';
    case 'student':
      return '/student';
    default:
      return '/login';
  }
};

const normalizeUser = (apiUser) => {
  if (!apiUser) return null;
  const roleId = apiUser.roleId || apiUser.role || 'student';
  const fallbackRole = CURRENT_USER_ROLES.find((r) => r.id === roleId);
  return {
    ...fallbackRole,
    ...apiUser,
    id: roleId,
    roleId,
    role: roleId,
    label: apiUser.roleLabel || fallbackRole?.label || roleId,
    roleLabel: apiUser.roleLabel || fallbackRole?.label || roleId,
    name: apiUser.name || fallbackRole?.name || 'VisionTrack User',
    avatar: apiUser.avatar || fallbackRole?.avatar
  };
};

const apiRequest = async (path, { method = 'GET', body, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  const authToken = token || localStorage.getItem(TOKEN_STORAGE_KEY);
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    const message =
      data.message ||
      (Array.isArray(data.errors) && data.errors.join(', ')) ||
      `Request failed (${response.status})`;
    return { success: false, status: response.status, message, data: data.data };
  }

  return { success: true, status: response.status, message: data.message, data: data.data };
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY) || null;
    } catch {
      return null;
    }
  });

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (savedUser) {
        return normalizeUser(JSON.parse(savedUser));
      }
      return null;
    } catch {
      return null;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return Boolean(localStorage.getItem(TOKEN_STORAGE_KEY) && localStorage.getItem(USER_STORAGE_KEY));
    } catch {
      return false;
    }
  });

  const currentRoleId = currentUser?.roleId || currentUser?.role || null;

  // Verify persisted session token against backend on mount
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!savedToken) return;

    let cancelled = false;
    apiRequest('/auth/me', { method: 'GET', token: savedToken }).then((res) => {
      if (cancelled) return;
      if (res.success && res.data?.user) {
        const normalized = normalizeUser(res.data.user);
        setCurrentUser(normalized);
        setIsAuthenticated(true);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(normalized));
        localStorage.setItem('visiontrack_auth_session', 'true');
        localStorage.setItem('visiontrack_role', normalized.roleId);
      } else if (res.status === 401) {
        setToken(null);
        setCurrentUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        localStorage.removeItem(USER_STORAGE_KEY);
        localStorage.removeItem('visiontrack_auth_session');
        localStorage.removeItem('visiontrack_role');
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const persistSession = (newToken, apiUser) => {
    const normalized = normalizeUser(apiUser);
    setToken(newToken);
    setCurrentUser(normalized);
    setIsAuthenticated(true);
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(normalized));
    localStorage.setItem('visiontrack_auth_session', 'true');
    localStorage.setItem('visiontrack_role', normalized.roleId);
    return normalized;
  };

  const login = async (identifier, password) => {
    if (!identifier || !password) {
      return { success: false, message: 'Please enter both User ID / Email and password.' };
    }

    // Attempt real backend authentication first
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ identifier, password })
      });
      const data = await res.json();
      if (res.ok && data.success && data.data?.token) {
        const u = data.data.user;
        const role = u.roleId || u.role;
        localStorage.setItem('visiontrack_token', data.data.token);
        localStorage.setItem('visiontrack_auth_session', 'true');
        localStorage.setItem('visiontrack_role', role);
        localStorage.setItem('visiontrack_user', JSON.stringify(u));
        setDbUser(u);
        setCurrentRoleId(role);
        setIsAuthenticated(true);
        return { success: true, roleId: role, user: u };
      }
    } catch {
      // Backend unavailable or error; fall through to local demo credentials
    }

    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { identifier: identifier.trim(), password }
      });

      if (res.success && res.data?.token && res.data?.user) {
        const normalized = persistSession(res.data.token, res.data.user);
        return { success: true, roleId: normalized.roleId, user: normalized };
      }

      return {
        success: false,
        message: res.message || 'Invalid credentials. Please verify your User ID / Email and password.'
      };
    } catch {
      return {
        success: false,
        message: 'Unable to connect to authentication server. Please ensure the backend is running.'
      };
    }
  };

  const loginAsRole = async (roleId) => {
    const demoAccount = DEMO_CREDENTIALS.find((acc) => acc.roleId === roleId);
    if (!demoAccount) {
      return { success: false, message: 'Demo role does not exist.' };
    }
    return await login(demoAccount.email, demoAccount.password);
  };

  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', token });
    } catch {
      // Ignore network errors during logout cleanup
    }
    setToken(null);
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem('visiontrack_auth_session');
    localStorage.removeItem('visiontrack_role');
  };

  const changePassword = async ({ identifier, currentPassword, newPassword, confirmPassword }) => {
    try {
      return await apiRequest('/auth/change-password', {
        method: 'POST',
        token,
        body: {
          identifier: identifier?.trim(),
          currentPassword,
          newPassword,
          confirmPassword
        }
      });
    } catch {
      return {
        success: false,
        message: 'Unable to reach server. Please ensure the backend server is running.'
      };
    }
  };

  const requestPasswordReset = async ({ identifier, reason }) => {
    try {
      return await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: {
          identifier: identifier?.trim(),
          reason: reason?.trim()
        }
      });
    } catch {
      return {
        success: false,
        message: 'Unable to reach server. Please ensure the backend server is running.'
      };
    }
  };

  const getPasswordResetRequests = async (status) => {
    try {
      const qs = status ? `?status=${encodeURIComponent(status)}` : '';
      return await apiRequest(`/auth/password-reset-requests${qs}`, {
        method: 'GET',
        token
      });
    } catch {
      return {
        success: false,
        message: 'Unable to load password reset requests.'
      };
    }
  };

  const adminResetPassword = async ({ requestId, identifier, newPassword, confirmPassword, adminNote }) => {
    try {
      return await apiRequest('/auth/admin-reset-password', {
        method: 'POST',
        token,
        body: {
          requestId,
          identifier: identifier?.trim(),
          newPassword,
          confirmPassword,
          adminNote: adminNote?.trim()
        }
      });
    } catch {
      return {
        success: false,
        message: 'Unable to reach server while resetting password.'
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        currentUser,
        currentRoleId,
        token,
        login,
        loginAsRole,
        logout,
        changePassword,
        requestPasswordReset,
        getPasswordResetRequests,
        adminResetPassword,
        allRoles: CURRENT_USER_ROLES,
        demoCredentials: DEMO_CREDENTIALS,
        getRoleDefaultPath
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

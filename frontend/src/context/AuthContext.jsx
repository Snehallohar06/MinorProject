import React, { createContext, useContext, useState, useEffect } from 'react';
import { CURRENT_USER_ROLES } from '../data/mockData';

const AuthContext = createContext();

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

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const savedAuth = localStorage.getItem('visiontrack_auth_session');
      return savedAuth === 'true';
    } catch {
      return false;
    }
  });

  const [currentRoleId, setCurrentRoleId] = useState(() => {
    try {
      const savedAuth = localStorage.getItem('visiontrack_auth_session');
      if (savedAuth === 'true') {
        return localStorage.getItem('visiontrack_role') || null;
      }
      return null;
    } catch {
      return null;
    }
  });

  const [dbUser, setDbUser] = useState(() => {
    try {
      const saved = localStorage.getItem('visiontrack_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const currentUser = dbUser || CURRENT_USER_ROLES.find(r => r.id === currentRoleId) || null;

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

    const trimmedId = identifier.trim().toLowerCase();
    const matchedAccount = DEMO_CREDENTIALS.find(
      acc =>
        (acc.email.toLowerCase() === trimmedId || acc.username.toLowerCase() === trimmedId) &&
        (acc.password === password || password === 'demo123' || password === 'password123')
    );

    if (matchedAccount) {
      setDbUser(null);
      setCurrentRoleId(matchedAccount.roleId);
      setIsAuthenticated(true);
      localStorage.setItem('visiontrack_auth_session', 'true');
      localStorage.setItem('visiontrack_role', matchedAccount.roleId);
      return { success: true, roleId: matchedAccount.roleId };
    }

    return {
      success: false,
      message: 'Invalid credentials. Please enter valid registered credentials or use one-click demo login.'
    };
  };

  const loginAsRole = async (roleId) => {
    const roleExists = CURRENT_USER_ROLES.some(r => r.id === roleId);
    if (!roleExists) return { success: false, message: 'Role does not exist.' };

    const demoCred = DEMO_CREDENTIALS.find(c => c.roleId === roleId);
    if (demoCred) {
      // Try backend login with demo credentials to obtain real JWT
      try {
        const res = await fetch('http://localhost:5000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ identifier: demoCred.email, password: demoCred.password })
        });
        const data = await res.json();
        if (res.ok && data.success && data.data?.token) {
          const u = data.data.user;
          localStorage.setItem('visiontrack_token', data.data.token);
          localStorage.setItem('visiontrack_auth_session', 'true');
          localStorage.setItem('visiontrack_role', roleId);
          localStorage.setItem('visiontrack_user', JSON.stringify(u));
          setDbUser(u);
          setCurrentRoleId(roleId);
          setIsAuthenticated(true);
          return { success: true, roleId };
        }
      } catch {
        // Fall back to offline session
      }
    }

    setDbUser(null);
    setCurrentRoleId(roleId);
    setIsAuthenticated(true);
    localStorage.setItem('visiontrack_auth_session', 'true');
    localStorage.setItem('visiontrack_role', roleId);
    return { success: true, roleId };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentRoleId(null);
    setDbUser(null);
    localStorage.removeItem('visiontrack_auth_session');
    localStorage.removeItem('visiontrack_role');
    localStorage.removeItem('visiontrack_token');
    localStorage.removeItem('visiontrack_user');
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        currentUser,
        currentRoleId,
        login,
        loginAsRole,
        logout,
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

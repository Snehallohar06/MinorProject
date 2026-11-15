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

  const currentUser = CURRENT_USER_ROLES.find(r => r.id === currentRoleId) || null;

  const login = (identifier, password) => {
    if (!identifier || !password) {
      return { success: false, message: 'Please enter both User ID / Email and password.' };
    }

    const trimmedId = identifier.trim().toLowerCase();
    const matchedAccount = DEMO_CREDENTIALS.find(
      acc =>
        (acc.email.toLowerCase() === trimmedId || acc.username.toLowerCase() === trimmedId) &&
        (acc.password === password || password === 'demo123' || password === 'password123')
    );

    if (matchedAccount) {
      setCurrentRoleId(matchedAccount.roleId);
      setIsAuthenticated(true);
      localStorage.setItem('visiontrack_auth_session', 'true');
      localStorage.setItem('visiontrack_role', matchedAccount.roleId);
      return { success: true, roleId: matchedAccount.roleId };
    }

    return {
      success: false,
      message: 'Invalid credentials. Please enter valid demo credentials or use one-click login.'
    };
  };

  const loginAsRole = (roleId) => {
    const roleExists = CURRENT_USER_ROLES.some(r => r.id === roleId);
    if (!roleExists) return { success: false, message: 'Role does not exist.' };

    setCurrentRoleId(roleId);
    setIsAuthenticated(true);
    localStorage.setItem('visiontrack_auth_session', 'true');
    localStorage.setItem('visiontrack_role', roleId);
    return { success: true, roleId };
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentRoleId(null);
    localStorage.removeItem('visiontrack_auth_session');
    localStorage.removeItem('visiontrack_role');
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

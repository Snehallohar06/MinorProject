import React, { createContext, useContext, useState, useEffect } from 'react';
import { CURRENT_USER_ROLES } from '../data/mockData';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentRoleId, setCurrentRoleId] = useState(() => {
    return localStorage.getItem('visiontrack_role') || 'admin';
  });

  const currentUser = CURRENT_USER_ROLES.find(r => r.id === currentRoleId) || CURRENT_USER_ROLES[0];

  const switchRole = (roleId) => {
    setCurrentRoleId(roleId);
    localStorage.setItem('visiontrack_role', roleId);
  };

  return (
    <AuthContext.Provider value={{ currentUser, currentRoleId, switchRole, allRoles: CURRENT_USER_ROLES }}>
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

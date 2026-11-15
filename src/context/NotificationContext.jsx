import React, { createContext, useContext, useState, useEffect } from 'react';
import { MOCK_NOTIFICATIONS } from '../data/mockData';

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('visiontrack_notifications_v3');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed reading notifications from storage', e);
    }
    return MOCK_NOTIFICATIONS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('visiontrack_notifications_v3', JSON.stringify(notifications));
    } catch (e) {
      console.warn('Failed saving notifications to storage', e);
    }
  }, [notifications]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id) => {
    setNotifications(prev =>
      prev.map(item => item.id === id ? { ...item, read: true } : item)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(item => ({ ...item, read: true })));
  };

  const clearNotification = (id) => {
    setNotifications(prev => prev.filter(item => item.id !== id));
  };

  const addNotification = (item) => {
    const newNotif = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      time: 'Just now',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      ...item
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const resetNotifications = () => {
    setNotifications(MOCK_NOTIFICATIONS);
    localStorage.setItem('visiontrack_notifications_v3', JSON.stringify(MOCK_NOTIFICATIONS));
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        clearNotification,
        addNotification,
        resetNotifications
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

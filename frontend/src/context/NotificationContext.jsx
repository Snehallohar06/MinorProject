import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const NotificationContext = createContext();

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('visiontrack_token');

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/notifications`, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        credentials: 'include'
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.data) {
        setNotifications(data.data.notifications || []);
        setUnreadCount(data.data.unreadCount ?? (data.data.notifications || []).filter(n => !n.read).length);
      }
    } catch {
      // Backend unreachable — keep current state
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (id) => {
    const token = getToken();
    try {
      if (token) {
        await fetch(`${API_BASE}/notifications/${id}/read`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          credentials: 'include'
        });
      }
    } catch {
      // proceed with optimistic update
    }
    setNotifications(prev =>
      prev.map(item => (item.id === id || item._id === id ? { ...item, read: true } : item))
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = async () => {
    const token = getToken();
    try {
      if (token) {
        await fetch(`${API_BASE}/notifications/read-all`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          credentials: 'include'
        });
      }
    } catch {
      // proceed with optimistic update
    }
    setNotifications(prev => prev.map(item => ({ ...item, read: true })));
    setUnreadCount(0);
  };

  const clearNotification = (id) => {
    setNotifications(prev => {
      const item = prev.find(n => n.id === id || n._id === id);
      const wasUnread = item && !item.read;
      if (wasUnread) {
        setUnreadCount(c => Math.max(0, c - 1));
      }
      return prev.filter(n => n.id !== id && n._id !== id);
    });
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
    setUnreadCount(prev => prev + 1);
  };

  const resetNotifications = () => {
    fetchNotifications();
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        clearNotification,
        addNotification,
        resetNotifications,
        fetchNotifications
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

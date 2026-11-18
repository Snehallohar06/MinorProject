import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Menu,
  Bell,
  Search,
  CheckCircle,
  AlertTriangle,
  Info,
  X,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ThemeToggle } from '../common/ThemeToggle';

export function Topbar({ onMenuClick }) {
  const { currentUser } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearNotification } = useNotifications();
  const location = useLocation();

  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const notificationRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getHeaderMeta = () => {
    const path = location.pathname;
    if (path === '/' || path === '/admin') {
      return { title: 'Executive Admin Operations', category: 'MIT Vishwaprayag University' };
    }
    if (path === '/staff') {
      return { title: 'Transport Staff Console', category: 'Fleet Operations' };
    }
    if (path === '/parent') {
      return { title: 'Parent Portal & Transit Status', category: 'Family Portal' };
    }
    if (path === '/student') {
      return { title: 'University Student Transit Pass', category: 'Digital Pass' };
    }
    if (path === '/students') {
      return { title: 'University Student Directory', category: 'Academic Transit' };
    }
    if (path === '/buses') {
      return { title: 'University Bus & Route Timetables', category: 'Fleet Schedules' };
    }
    if (path === '/manifest') {
      return { title: 'Bus-Wise Passenger Manifest', category: 'Passenger Roll' };
    }
    if (path === '/tracking') {
      return { title: 'Live GPS Bus Tracking', category: 'Telemetry' };
    }
    if (path === '/attendance') {
      return { title: 'Face Recognition Terminal', category: 'Biometrics Engine' };
    }
    if (path === '/boarding-records') {
      return { title: 'Boarding & Departure Stream', category: 'Audit Log' };
    }
    if (path === '/reports') {
      return { title: 'Transit & Attendance Analytics', category: 'Reports' };
    }
    if (path === '/settings') {
      return { title: 'System Settings & Parameters', category: 'Preferences' };
    }
    return { title: 'VisionTrack MIT-VPU Portal', category: 'Dashboard' };
  };

  const headerMeta = getHeaderMeta();

  return (
    <header className="sticky top-0 z-30 h-18 py-3 bg-white/80 dark:bg-[#080716]/75 backdrop-blur-2xl border-b border-slate-200/80 dark:border-white/[0.07] px-4 sm:px-6 flex items-center justify-between transition-colors duration-200">
      {/* Left: Mobile hamburger & Page Title */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] rounded-xl lg:hidden focus:outline-none"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/15 px-2 py-0.5 rounded-full border border-violet-200/70 dark:border-violet-400/25 hidden sm:inline-block">
              {headerMeta.category}
            </span>
          </div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-tight truncate mt-0.5">
            {headerMeta.title}
          </h1>
        </div>
      </div>

      {/* Middle: Quick Search */}
      <div className="hidden md:flex items-center flex-1 max-w-xs mx-6">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search students, buses, routes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.09] rounded-full text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400/60 transition-all"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle variant="segmented" />

        {currentUser && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.09] text-xs font-semibold text-slate-700 dark:text-slate-200">
            <span className="w-2 h-2 rounded-full bg-violet-500 shadow-[0_0_8px_#8b5cf6]" />
            <span>{currentUser.label}</span>
          </div>
        )}

        {/* Notification Bell */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setNotificationDropdownOpen(!notificationDropdownOpen)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.07] rounded-full relative transition-colors focus:outline-none"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e] ring-2 ring-white dark:ring-[#080716]" />
            )}
          </button>

          {notificationDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-[420px] obsidian-card rounded-2xl shadow-glass py-2 z-50 animate-scale-in overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-white/[0.07] flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Notification Centre</h4>
                    <span className="text-[10px] font-bold bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 px-2 py-0.5 rounded-full border border-violet-200 dark:border-violet-400/30">
                      Simulated Alerts
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Live transit notifications &amp; boarding alerts
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-violet-600 dark:text-violet-400 font-semibold hover:text-violet-700 dark:hover:text-violet-300 transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Filter Chips */}
              <div className="px-3 py-2 border-b border-slate-100 dark:border-white/[0.07] flex items-center gap-1.5 overflow-x-auto text-xs">
                {[
                  { id: 'ALL', label: 'All Alerts' },
                  { id: 'UNREAD', label: `Unread (${unreadCount})` },
                  { id: 'boarding', label: 'Boarding' },
                  { id: 'departure', label: 'Departure' },
                  { id: 'delay', label: 'Delays' },
                  { id: 'arrival', label: 'Arrivals' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setNotifFilter(f.id)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      notifFilter === f.id
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/[0.12]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Notifications List */}
              <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.06]">
                {(() => {
                  const filtered = notifications.filter((n) => {
                    if (notifFilter === 'UNREAD') return !n.read;
                    if (notifFilter === 'ALL') return true;
                    return n.category === notifFilter;
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500">
                        No notifications found under this filter.
                      </div>
                    );
                  }

                  return filtered.map((item) => (
                    <div
                      key={item.id}
                      className={`p-3.5 hover:bg-slate-50/80 dark:hover:bg-white/[0.04] transition-colors flex gap-3 relative group ${
                        !item.read ? 'bg-violet-50/40 dark:bg-violet-500/[0.07]' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {item.type === 'success' && (
                          <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                            <CheckCircle className="w-4 h-4" />
                          </div>
                        )}
                        {item.type === 'warning' && (
                          <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/20">
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                        )}
                        {item.type === 'info' && (
                          <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-500/15 text-violet-600 dark:text-violet-300 flex items-center justify-center border border-violet-500/20">
                            <Info className="w-4 h-4" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 pr-6">
                        <div className="flex items-center justify-between gap-1">
                          <p
                            className={`text-xs truncate ${
                              !item.read
                                ? 'font-bold text-slate-900 dark:text-white'
                                : 'font-semibold text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {item.title}
                          </p>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0 font-mono">
                            {item.time || item.timestamp}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                          {item.description}
                        </p>

                        <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500">
                          <span className="font-mono bg-slate-100 dark:bg-white/[0.06] px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300">
                            {item.timestamp || '07:15 AM'} • {item.date || '2026-11-15'}
                          </span>
                          {item.busId && (
                            <span className="text-violet-600 dark:text-violet-400 font-semibold">
                              {item.busId}
                            </span>
                          )}
                          {!item.read && (
                            <button
                              onClick={() => markAsRead(item.id)}
                              className="text-violet-600 dark:text-violet-400 font-semibold hover:underline ml-auto flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" /> Mark read
                            </button>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => clearNotification(item.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 absolute top-2 right-2 rounded-lg transition-opacity"
                        title="Dismiss notification"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ));
                })()}
              </div>

              <div className="p-2.5 border-t border-slate-100 dark:border-white/[0.07] text-center">
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  {notifications.length} simulated alerts • MIT-VPU Dispatch
                </span>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Info */}
        {currentUser && (
          <div className="flex items-center gap-2.5 pl-2.5 border-l border-slate-200 dark:border-white/[0.08]">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-violet-500/30 shadow-sm"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#080716]" />
            </div>
            <div className="hidden xl:block text-left">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-tight truncate max-w-[120px]">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-violet-600 dark:text-violet-300 font-medium">
                {currentUser.label}
              </p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Bell,
  Search,
  CheckCircle,
  AlertTriangle,
  Info,
  ChevronDown,
  User,
  Shield,
  Bus,
  Users,
  GraduationCap,
  ExternalLink,
  Sparkles,
  X,
  Clock,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ThemeToggle } from '../common/ThemeToggle';

export function Topbar({ onMenuClick }) {
  const { currentUser, currentRoleId } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearNotification } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const notificationRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute page title and subtitle from route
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
      return { title: 'Simulated GPS Bus Tracking', category: 'Simulated Telemetry' };
    }
    if (path === '/attendance') {
      return { title: 'Prototype Face Recognition Terminal', category: 'Demonstration Engine' };
    }
    if (path === '/boarding-records') {
      return { title: 'Boarding & Departure Event Stream', category: 'Sample Audit' };
    }
    if (path === '/reports') {
      return { title: 'Monthly Transit & Attendance Audit', category: 'Analytics' };
    }
    if (path === '/settings') {
      return { title: 'System Settings & Parameters', category: 'Preferences' };
    }
    return { title: 'VisionTrack MIT-VPU Portal', category: 'Dashboard' };
  };

  const headerMeta = getHeaderMeta();

  const getRoleBadgeVariant = (roleId) => {
    switch (roleId) {
      case 'admin':
        return 'primary';
      case 'staff':
        return 'warning';
      case 'parent':
        return 'info';
      case 'student':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <header className="sticky top-0 z-30 h-18 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between transition-colors duration-200">
      {/* Left: Mobile hamburger & Page Breadcrumb Title */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl lg:hidden focus:outline-none"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-full border border-blue-100 dark:border-blue-900 hidden sm:inline-block">
              {headerMeta.category}
            </span>
          </div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight leading-tight">
            {headerMeta.title}
          </h1>
        </div>
      </div>

      {/* Middle: Quick Search (Desktop) */}
      <div className="hidden md:flex items-center flex-1 max-w-xs mx-6">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search students, buses, routes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Right Controls: Theme Toggle + Role Badge + Notification Bell + User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Theme Toggle (Light / Dark / System) */}
        <ThemeToggle variant="segmented" />

        {/* Role Badge Indicator */}
        {currentUser && (
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
            <span>{currentUser.label}</span>
          </div>
        )}

        {/* Notification Bell */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setNotificationDropdownOpen(!notificationDropdownOpen)}
            className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl relative transition-colors focus:outline-none"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900"></span>
            )}
          </button>

          {notificationDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-[420px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/90 dark:border-slate-800 py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150 overflow-hidden">
              {/* Header */}
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Notification Centre</h4>
                    <span className="text-[10px] font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                      Simulated Alerts
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Live transit notifications & boarding alarms (Demo Mode)
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Notification Filter Chips */}
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto bg-white dark:bg-slate-900 text-xs">
                {[
                  { id: 'ALL', label: 'All Alerts' },
                  { id: 'UNREAD', label: `Unread (${unreadCount})` },
                  { id: 'boarding', label: 'Boarding' },
                  { id: 'departure', label: 'Departure' },
                  { id: 'delay', label: 'Delays' },
                  { id: 'arrival', label: 'Arrivals' }
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setNotifFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      notifFilter === f.id
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Notifications List */}
              <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {(() => {
                  const filtered = notifications.filter(n => {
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
                      className={`p-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors flex gap-3 relative group ${
                        !item.read ? 'bg-blue-50/30 dark:bg-blue-950/20' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {item.type === 'success' && (
                          <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                            <CheckCircle className="w-4 h-4" />
                          </div>
                        )}
                        {item.type === 'warning' && (
                          <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                        )}
                        {item.type === 'info' && (
                          <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                            <Info className="w-4 h-4" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 pr-6">
                        <div className="flex items-center justify-between gap-1">
                          <p className={`text-xs truncate ${!item.read ? 'font-bold text-slate-900 dark:text-white' : 'font-semibold text-slate-700 dark:text-slate-300'}`}>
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
                          <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-600 dark:text-slate-300">
                            {item.timestamp || '07:15 AM'} • {item.date || '2026-11-15'}
                          </span>
                          {item.busId && (
                            <span className="text-blue-600 dark:text-blue-400 font-semibold">{item.busId}</span>
                          )}
                          {!item.read && (
                            <button
                              onClick={() => markAsRead(item.id)}
                              className="text-blue-600 dark:text-blue-400 font-semibold hover:underline ml-auto flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" /> Mark read
                            </button>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => clearNotification(item.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 absolute top-2 right-2 rounded-lg transition-opacity"
                        title="Dismiss notification"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ));
                })()}
              </div>

              {/* Footer */}
              <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 text-center">
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Total {notifications.length} simulated alerts • MIT Vishwaprayag University Dispatch
                </span>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Info */}
        {currentUser && (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-xl object-cover ring-2 ring-slate-100 dark:ring-slate-800 shadow-sm"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
            </div>
            <div className="hidden xl:block text-left">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-tight truncate max-w-[120px]">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">{currentUser.label}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

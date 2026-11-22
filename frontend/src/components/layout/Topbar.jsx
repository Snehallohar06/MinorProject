import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import {
  Menu,
  Bell,
  Search,
  CheckCircle,
  AlertTriangle,
  Info,
  X,
  Check,
  KeyRound
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { ThemeToggle } from '../common/ThemeToggle';
import { PasswordRecoveryModal } from '../auth/PasswordRecoveryModal';

export function Topbar({ onMenuClick }) {
  const { currentUser } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearNotification } = useNotifications();
  const location = useLocation();

  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [popoverCoords, setPopoverCoords] = useState({ top: 72, right: 20 });

  const bellButtonRef = useRef(null);
  const popoverRef = useRef(null);

  const updatePopoverPosition = useCallback(() => {
    if (!bellButtonRef.current) return;
    const rect = bellButtonRef.current.getBoundingClientRect();
    setPopoverCoords({
      top: rect.bottom + 10,
      right: Math.max(12, window.innerWidth - rect.right),
    });
  }, []);

  useEffect(() => {
    if (notificationDropdownOpen) {
      updatePopoverPosition();
      window.addEventListener('resize', updatePopoverPosition);
      window.addEventListener('scroll', updatePopoverPosition, { passive: true });
    }
    return () => {
      window.removeEventListener('resize', updatePopoverPosition);
      window.removeEventListener('scroll', updatePopoverPosition);
    };
  }, [notificationDropdownOpen, updatePopoverPosition]);

  useEffect(() => {
    function handleClickOutside(event) {
      const clickedBell = bellButtonRef.current && bellButtonRef.current.contains(event.target);
      const clickedPopover = popoverRef.current && popoverRef.current.contains(event.target);
      if (!clickedBell && !clickedPopover) {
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
    <header className="sticky top-0 z-30 py-3 topbar-liquid-glass px-4 sm:px-6 flex items-center justify-between transition-colors duration-200">
      {/* Left: Mobile hamburger & Page Title */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/[0.08] rounded-xl lg:hidden focus:outline-none"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-500/12 dark:bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-300/60 dark:border-emerald-400/25 hidden sm:inline-block">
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
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
          <input
            type="text"
            placeholder="Search students, buses, routes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/50 dark:bg-white/[0.05] border border-white/70 dark:border-white/[0.1] rounded-full text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400/60 transition-all backdrop-blur-md"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle variant="segmented" />

        {currentUser && (
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/50 dark:bg-white/[0.06] border border-white/70 dark:border-white/[0.1] text-xs font-semibold text-slate-700 dark:text-slate-200 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
            <span>{currentUser.label}</span>
          </div>
        )}

        {/* Notification Bell (Popover rendered via Portal to document.body for true Apple Liquid Glass backdrop blur!) */}
        <div className="relative">
          <button
            ref={bellButtonRef}
            onClick={() => setNotificationDropdownOpen((prev) => !prev)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.08] rounded-full relative transition-colors focus:outline-none"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e] ring-2 ring-white dark:ring-[#080716]" />
            )}
          </button>

          {notificationDropdownOpen &&
            createPortal(
              <div
                ref={popoverRef}
                style={{ top: `${popoverCoords.top}px`, right: `${popoverCoords.right}px` }}
                className="fixed w-[calc(100vw-24px)] sm:w-[420px] popover-liquid-glass rounded-3xl py-2 z-[999] animate-scale-in overflow-hidden text-slate-900 dark:text-slate-100"
              >
                <div className="px-4 py-3 border-b border-slate-900/10 dark:border-white/[0.08] flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">Notification Centre</h4>
                      <span className="text-[10px] font-bold bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-300/60 dark:border-emerald-400/30">
                        Simulated Alerts
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                      Live transit notifications &amp; boarding alerts
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold hover:underline transition-colors"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                {/* Filter Chips */}
                <div className="px-3 py-2 border-b border-slate-900/10 dark:border-white/[0.08] flex items-center gap-1.5 overflow-x-auto text-xs">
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
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-all ${
                        notifFilter === f.id
                          ? 'liquid-selected text-white'
                          : 'bg-white/50 dark:bg-white/[0.07] text-slate-700 dark:text-slate-300 hover:bg-white/75 dark:hover:bg-white/[0.14]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Notifications List */}
                <div className="max-h-96 overflow-y-auto divide-y divide-slate-900/8 dark:divide-white/[0.07]">
                  {(() => {
                    const filtered = notifications.filter((n) => {
                      if (notifFilter === 'UNREAD') return !n.read;
                      if (notifFilter === 'ALL') return true;
                      return n.category === notifFilter;
                    });

                    if (filtered.length === 0) {
                      return (
                        <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                          No notifications found under this filter.
                        </div>
                      );
                    }

                    return filtered.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3.5 hover:bg-white/40 dark:hover:bg-white/[0.06] transition-colors flex gap-3 relative group ${
                          !item.read ? 'bg-violet-500/[0.07] dark:bg-violet-500/[0.09]' : ''
                        }`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {item.type === 'success' && (
                            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center border border-emerald-500/25">
                              <CheckCircle className="w-4 h-4" />
                            </div>
                          )}
                          {item.type === 'warning' && (
                            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center border border-amber-500/25">
                              <AlertTriangle className="w-4 h-4" />
                            </div>
                          )}
                          {item.type === 'info' && (
                            <div className="w-8 h-8 rounded-xl bg-violet-500/15 text-violet-700 dark:text-violet-300 flex items-center justify-center border border-violet-500/25">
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
                                  : 'font-semibold text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {item.title}
                            </p>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 shrink-0 font-mono">
                              {item.time || item.timestamp}
                            </span>
                          </div>

                          <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 leading-snug">
                            {item.description}
                          </p>

                          <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                            <span className="font-mono bg-white/55 dark:bg-white/[0.08] px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-200">
                              {item.timestamp || '07:15 AM'} • {item.date || '2026-11-15'}
                            </span>
                            {item.busId && (
                              <span className="text-emerald-700 dark:text-emerald-300 font-semibold">
                                {item.busId}
                              </span>
                            )}
                            {!item.read && (
                              <button
                                onClick={() => markAsRead(item.id)}
                                className="text-emerald-700 dark:text-emerald-300 font-semibold hover:underline ml-auto flex items-center gap-1"
                              >
                                <Check className="w-3 h-3" /> Mark read
                              </button>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => clearNotification(item.id)}
                          className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white p-1 absolute top-2 right-2 rounded-lg transition-opacity"
                          title="Dismiss notification"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ));
                  })()}
                </div>

                <div className="p-2.5 border-t border-slate-900/10 dark:border-white/[0.08] text-center">
                  <span className="text-[11px] text-slate-600 dark:text-slate-400">
                    {notifications.length} simulated alerts • MIT-VPU Dispatch
                  </span>
                </div>
              </div>,
              document.body
            )}
        </div>

        {/* Password Management Trigger */}
        {currentUser && (
          <button
            type="button"
            onClick={() => setPasswordModalOpen(true)}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-white/60 dark:hover:bg-white/[0.08] rounded-full transition-colors focus:outline-none"
            title="Change Password / Password Recovery"
            aria-label="Password management"
          >
            <KeyRound className="w-4 h-4" />
          </button>
        )}

        {/* User Profile Info */}
        {currentUser && (
          <div className="flex items-center gap-2.5 pl-2.5 border-l border-slate-300/60 dark:border-white/[0.08]">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-500/30 shadow-sm"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#080716]" />
            </div>
            <div className="hidden xl:block text-left">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-tight truncate max-w-[120px]">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-emerald-700 dark:text-emerald-300 font-medium">
                {currentUser.label}
              </p>
            </div>
          </div>
        )}
      </div>

      <PasswordRecoveryModal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        initialTab="change"
      />
    </header>
  );
}

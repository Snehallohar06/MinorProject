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
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export function Topbar({ onMenuClick }) {
  const { currentUser, currentRoleId, switchRole, allRoles } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [notificationDropdownOpen, setNotificationDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const roleRef = useRef(null);
  const notificationRef = useRef(null);

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (roleRef.current && !roleRef.current.contains(event.target)) {
        setRoleDropdownOpen(false);
      }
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
      return { title: 'Live GPS University Bus Tracking', category: 'Real-Time Telemetry' };
    }
    if (path === '/attendance') {
      return { title: 'Vision Face Recognition Terminal', category: 'Edge AI Biometrics' };
    }
    if (path === '/boarding-records') {
      return { title: 'Boarding & Departure Event Stream', category: 'Biometric Audit' };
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

  const handleRoleSelect = (roleId) => {
    switchRole(roleId);
    setRoleDropdownOpen(false);
    // Navigate automatically to that role's default dashboard for seamless UX
    if (roleId === 'admin') navigate('/admin');
    else if (roleId === 'staff') navigate('/staff');
    else if (roleId === 'parent') navigate('/parent');
    else if (roleId === 'student') navigate('/student');
  };

  const getRoleIcon = (roleId) => {
    switch (roleId) {
      case 'admin':
        return Shield;
      case 'staff':
        return Bus;
      case 'parent':
        return Users;
      case 'student':
        return GraduationCap;
      default:
        return User;
    }
  };

  return (
    <header className="sticky top-0 z-30 h-18 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between">
      {/* Left: Mobile hamburger & Page Breadcrumb Title */}
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl lg:hidden focus:outline-none"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100 hidden sm:inline-block">
              {headerMeta.category}
            </span>
          </div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight">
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
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Right Controls: Role Switcher + Notification Bell + User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Role Persona Switcher Pill (Great for project demonstrations) */}
        <div className="relative" ref={roleRef}>
          <button
            onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/80 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-blue-600"></span>
            <span className="hidden sm:inline text-slate-500 font-normal">Role:</span>
            <span>{currentUser.label}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {roleDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="px-3 py-1.5 border-b border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Switch Demo Persona
                </p>
                <p className="text-[11px] text-slate-500">
                  Preview different dashboard views
                </p>
              </div>

              <div className="p-1 space-y-0.5">
                {allRoles.map((role) => {
                  const RoleIcon = getRoleIcon(role.id);
                  const isSelected = role.id === currentRoleId;

                  return (
                    <button
                      key={role.id}
                      onClick={() => handleRoleSelect(role.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-colors ${
                        isSelected
                          ? 'bg-blue-50 text-blue-700 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                            isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <RoleIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="leading-tight">{role.label}</p>
                          <p className="text-[10px] text-slate-400 font-normal">{role.name}</p>
                        </div>
                      </div>
                      {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setNotificationDropdownOpen(!notificationDropdownOpen)}
            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl relative transition-colors focus:outline-none"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white"></span>
            )}
          </button>

          {notificationDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Notifications</h4>
                  <p className="text-[11px] text-slate-500">Live safety and boarding alerts</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs text-blue-600 font-medium hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No new alerts at this time.
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => markAsRead(item.id)}
                      className={`p-3.5 hover:bg-slate-50 transition-colors cursor-pointer flex gap-3 ${
                        !item.read ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {item.type === 'success' && (
                          <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                            <CheckCircle className="w-4 h-4" />
                          </div>
                        )}
                        {item.type === 'warning' && (
                          <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                        )}
                        {item.type === 'info' && (
                          <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                            <Info className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {item.title}
                          </p>
                          <span className="text-[10px] text-slate-400 shrink-0">{item.time}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 leading-snug line-clamp-2">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar with Status indicator */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="relative">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-8 h-8 rounded-xl object-cover ring-2 ring-slate-100 shadow-sm"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-semibold text-slate-800 leading-tight truncate max-w-[120px]">
              {currentUser.name}
            </p>
            <p className="text-[10px] text-slate-400 font-medium">{currentUser.label}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

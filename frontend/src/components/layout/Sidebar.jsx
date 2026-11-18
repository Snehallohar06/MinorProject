import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  Bus,
  ScanFace,
  MapPin,
  FileBarChart2,
  Settings,
  GraduationCap,
  Radio,
  FileSpreadsheet,
  ClipboardCheck,
  LogOut,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function Sidebar({ isOpen, onClose }) {
  const { currentRoleId, currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const getRoleSections = () => {
    switch (currentRoleId) {
      case 'admin':
        return [
          {
            title: 'Executive Operations',
            items: [
              { name: 'Admin Dashboard', path: '/admin', icon: ShieldAlert, badge: 'Full Access' },
            ],
          },
          {
            title: 'Academic & Fleet',
            items: [
              { name: 'Student Directory', path: '/students', icon: Users, highlight: true },
              { name: 'Bus Management', path: '/buses', icon: Bus },
              { name: 'Bus-Wise Manifest', path: '/manifest', icon: FileSpreadsheet },
            ],
          },
          {
            title: 'Live Transit & Biometrics',
            items: [
              { name: 'Live GPS Tracking', path: '/tracking', icon: MapPin, live: true },
              { name: 'Face ID Terminal', path: '/attendance', icon: ScanFace, highlight: true },
              { name: 'Boarding & Departure', path: '/boarding-records', icon: ClipboardCheck },
            ],
          },
          {
            title: 'Intelligence & System',
            items: [
              { name: 'Transport Reports', path: '/reports', icon: FileBarChart2 },
              { name: 'System Settings', path: '/settings', icon: Settings },
            ],
          },
        ];

      case 'staff':
        return [
          {
            title: 'Transport Operations',
            items: [
              { name: 'Staff Console', path: '/staff', icon: Bus, badge: 'Driver' },
            ],
          },
          {
            title: 'Assigned Fleet & Manifest',
            items: [
              { name: 'Bus & Timetables', path: '/buses', icon: Bus },
              { name: 'Passenger Manifest', path: '/manifest', icon: FileSpreadsheet },
              { name: 'Live Route Tracking', path: '/tracking', icon: MapPin, live: true },
            ],
          },
          {
            title: 'Doorway Biometrics',
            items: [
              { name: 'Face ID Scanner', path: '/attendance', icon: ScanFace, highlight: true },
              { name: 'Boarding Log', path: '/boarding-records', icon: ClipboardCheck },
            ],
          },
        ];

      case 'parent':
        return [
          {
            title: 'Family Transit Portal',
            items: [
              { name: 'Parent Dashboard', path: '/parent', icon: Users, badge: 'Ward Status' },
              { name: 'Assigned Bus Tracking', path: '/tracking', icon: MapPin, live: true },
            ],
          },
        ];

      case 'student':
        return [
          {
            title: 'Student Transit Portal',
            items: [
              { name: 'Student Pass & Portal', path: '/student', icon: GraduationCap, badge: 'Transit Pass' },
              { name: 'Assigned Bus Tracking', path: '/tracking', icon: MapPin, live: true },
              { name: 'My Travel Records', path: '/boarding-records', icon: ClipboardCheck },
            ],
          },
        ];

      default:
        return [];
    }
  };

  const navigationSections = getRoleSections();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 dark:bg-black/75 backdrop-blur-md lg:hidden transition-opacity"
        />
      )}

      {/* Liquid Glass Left Navigation Rail (Adapts to Light & Dark Modes) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 sidebar-liquid-glass text-slate-700 dark:text-slate-300 flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Subtle violet ambient glow behind glass */}
        <div className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 rounded-full bg-violet-500/15 dark:bg-violet-600/20 blur-[70px]" />

        {/* Brand Header */}
        <div className="relative px-5 py-4 flex items-center justify-between border-b border-indigo-200/50 dark:border-white/[0.08]">
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-violet-500 via-violet-600 to-indigo-700 flex items-center justify-center text-white border border-violet-300/35 shadow-[0_3px_0_#4c1d95,0_10px_22px_-4px_rgba(124,58,237,0.55),inset_0_1.5px_0_rgba(255,255,255,0.4)] group-hover:scale-105 transition-transform">
              <ScanFace className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  VisionTrack
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider bg-violet-500/15 dark:bg-violet-500/20 text-violet-700 dark:text-violet-200 px-1.5 py-0.5 rounded-full border border-violet-300/60 dark:border-violet-400/30">
                  MIT-VPU
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[165px]">
                MIT Vishwaprayag University
              </p>
            </div>
          </NavLink>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-black/5 dark:hover:bg-white/[0.08] lg:hidden transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Liquid Glass Session Card */}
        {currentUser && (
          <div className="relative px-4 py-3.5 border-b border-indigo-200/50 dark:border-white/[0.07]">
            <div className="flex items-center justify-between text-[10px] mb-2 px-1">
              <span className="uppercase tracking-[0.12em] font-semibold text-slate-500">
                Session
              </span>
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                Active
              </span>
            </div>
            <div className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/65 dark:bg-white/[0.05] backdrop-blur-xl border border-white/85 dark:border-white/[0.12] shadow-[0_6px_16px_-6px_rgba(76,29,149,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.16)]">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-9 h-9 rounded-xl object-cover ring-1 ring-violet-400/40"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {currentUser.name}
                </p>
                <p className="text-[11px] text-violet-600 dark:text-violet-300 font-medium truncate">
                  {currentUser.label}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Sections */}
        <div className="relative flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
          {navigationSections.map((section, idx) => (
            <div key={idx} className="space-y-1">
              <h5 className="px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500 mb-2">
                {section.title}
              </h5>
              <div className="space-y-1.5">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => {
                        if (window.innerWidth < 1024) onClose();
                      }}
                      className={({ isActive }) =>
                        `relative group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-to-b from-violet-500 via-violet-600 to-indigo-700 text-white border border-violet-300/35 shadow-[0_3px_0_#3b1578,0_10px_24px_-6px_rgba(124,58,237,0.65),inset_0_1.5px_0_rgba(255,255,255,0.4)]'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.06] hover:border-white/80 dark:hover:border-white/[0.1] border border-transparent'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 transition-colors ${
                                isActive
                                  ? 'text-white'
                                  : item.highlight
                                  ? 'text-violet-600 dark:text-violet-400 group-hover:text-violet-700 dark:group-hover:text-violet-300'
                                  : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                              }`}
                            />
                            <span className="truncate">{item.name}</span>
                          </div>

                          {item.live && (
                            <span
                              className={`flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full border backdrop-blur-md ${
                                isActive
                                  ? 'bg-white/20 text-white border-white/30'
                                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-400/40 dark:border-emerald-400/30'
                              }`}
                            >
                              <Radio className="w-2.5 h-2.5 animate-pulse-soft" />
                              Live
                            </span>
                          )}

                          {item.badge && !item.live && (
                            <span
                              className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                                isActive
                                  ? 'bg-white/20 text-white'
                                  : 'bg-white/70 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer & Liquid Glass Sign Out */}
        <div className="relative p-4 border-t border-indigo-200/50 dark:border-white/[0.07] space-y-2.5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-600 border border-rose-300/60 dark:border-rose-500/25 hover:border-rose-400/50 backdrop-blur-md transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out ({currentUser?.label || 'Account'})</span>
          </button>

          <div className="flex items-center justify-between text-[10px] text-slate-500 px-1 pt-0.5">
            <span>VisionTrack Transit</span>
            <span className="font-mono text-violet-600/80 dark:text-violet-400/80">Liquid Glass</span>
          </div>
        </div>
      </aside>
    </>
  );
}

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
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-md lg:hidden transition-opacity"
        />
      )}

      {/* Obsidian Glass Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#080716]/95 backdrop-blur-2xl text-slate-300 border-r border-white/[0.07] flex flex-col transition-transform duration-300 ease-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Subtle violet top-left corner ambient glow */}
        <div className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 rounded-full bg-violet-600/20 blur-[70px]" />

        {/* Brand Header */}
        <div className="relative h-18 px-5 py-4 flex items-center justify-between border-b border-white/[0.06]">
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-500 to-purple-400 flex items-center justify-center text-white shadow-violet-glow ring-1 ring-white/20 group-hover:scale-105 transition-transform">
              <ScanFace className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight text-white">VisionTrack</span>
                <span className="text-[9px] font-bold uppercase tracking-wider bg-violet-500/20 text-violet-300 px-1.5 py-0.5 rounded-full border border-violet-400/30">
                  MIT-VPU
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate max-w-[165px]">
                MIT Vishwaprayag University
              </p>
            </div>
          </NavLink>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/[0.08] lg:hidden transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Account Session Card */}
        {currentUser && (
          <div className="relative px-4 py-3.5 border-b border-white/[0.06]">
            <div className="flex items-center justify-between text-[10px] mb-2 px-1">
              <span className="uppercase tracking-[0.12em] font-semibold text-slate-500">
                Session
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                Active
              </span>
            </div>
            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08]">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-9 h-9 rounded-lg object-cover ring-1 ring-violet-400/40"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
                <p className="text-[11px] text-violet-300 font-medium truncate">{currentUser.label}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Sections */}
        <div className="relative flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
          {navigationSections.map((section, idx) => (
            <div key={idx} className="space-y-1">
              <h5 className="px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500 mb-2">
                {section.title}
              </h5>
              <div className="space-y-1">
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
                        `group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-to-r from-violet-600/90 via-indigo-600/85 to-purple-600/80 text-white shadow-violet-glow border border-white/15'
                            : 'text-slate-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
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
                                  ? 'text-violet-400 group-hover:text-violet-300'
                                  : 'text-slate-500 group-hover:text-slate-200'
                              }`}
                            />
                            <span className="truncate">{item.name}</span>
                          </div>

                          {item.live && (
                            <span
                              className={`flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full border ${
                                isActive
                                  ? 'bg-white/20 text-white border-white/25'
                                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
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
                                  ? 'bg-white/15 text-white'
                                  : 'bg-white/[0.05] text-slate-400 group-hover:text-slate-200'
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

        {/* Footer & Sign Out */}
        <div className="relative p-4 border-t border-white/[0.06] space-y-2.5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-600/80 border border-rose-500/20 hover:border-rose-400/50 transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out ({currentUser?.label || 'Account'})</span>
          </button>

          <div className="flex items-center justify-between text-[10px] text-slate-500 px-1 pt-0.5">
            <span>VisionTrack Transit</span>
            <span className="font-mono text-violet-400/70">v2.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}

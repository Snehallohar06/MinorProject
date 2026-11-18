import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  Bus,
  ScanFace,
  MapPin,
  FileBarChart2,
  Settings,
  GraduationCap,
  Sparkles,
  Radio,
  FileSpreadsheet,
  BookOpen,
  ClipboardCheck,
  LogOut,
  X,
  Shield
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UNIVERSITY_INFO } from '../../data/mockData';

export function Sidebar({ isOpen, onClose }) {
  const { currentRoleId, currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Role-Specific Navigation Definitions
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
            title: 'Academic & Fleet Management',
            items: [
              { name: 'Student Directory', path: '/students', icon: Users, highlight: true },
              { name: 'Bus Management', path: '/buses', icon: Bus },
              { name: 'Bus-Wise Manifest', path: '/manifest', icon: FileSpreadsheet },
            ],
          },
          {
            title: 'Live Transit & Biometrics',
            items: [
              { name: 'Live GPS Bus Tracking', path: '/tracking', icon: MapPin, live: true },
              { name: 'Face ID Terminal', path: '/attendance', icon: ScanFace, highlight: true },
              { name: 'Boarding & Departure', path: '/boarding-records', icon: ClipboardCheck },
            ],
          },
          {
            title: 'Intelligence & Preferences',
            items: [
              { name: 'Transport Reports & Audit', path: '/reports', icon: FileBarChart2 },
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
              { name: 'Bus & Route Timetables', path: '/buses', icon: Bus },
              { name: 'Passenger Manifest', path: '/manifest', icon: FileSpreadsheet },
              { name: 'Live Route Tracking', path: '/tracking', icon: MapPin, live: true },
            ],
          },
          {
            title: 'Doorway Biometrics',
            items: [
              { name: 'Doorway Face ID Scanner', path: '/attendance', icon: ScanFace, highlight: true },
              { name: 'Boarding & Departure Log', path: '/boarding-records', icon: ClipboardCheck },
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
              { name: 'Student Portal & Pass', path: '/student', icon: GraduationCap, badge: 'Transit Pass' },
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
          className="fixed inset-0 z-40 bg-slate-950/70 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#0B132B] text-slate-300 border-r border-slate-800/80 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-18 px-5 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/40">
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/25 group-hover:scale-105 transition-transform">
              <ScanFace className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-bold tracking-tight text-white">VisionTrack</span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/30">
                  MIT-VPU
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate max-w-[170px]">
                MIT Vishwaprayag University
              </p>
            </div>
          </NavLink>

          {/* Close button for mobile */}
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Active Account Card */}
        {currentUser && (
          <div className="px-4 py-3 bg-slate-900/40 border-b border-slate-800/50">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span className="uppercase tracking-wider font-semibold text-[10px] text-slate-400">
                Authenticated
              </span>
              <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Active Session
              </span>
            </div>
            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-800/50 border border-slate-700/60">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-lg object-cover ring-1 ring-blue-500/30"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
                <p className="text-[11px] text-blue-400 font-medium truncate">{currentUser.label}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {navigationSections.map((section, idx) => (
            <div key={idx} className="space-y-1">
              <h5 className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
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
                        `group flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                            : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                        }`
                      }
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            item.highlight
                              ? 'text-blue-400 group-hover:text-blue-300'
                              : 'text-slate-400 group-hover:text-slate-200'
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                      </div>

                      {item.live && (
                        <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded border border-blue-500/30">
                          <Radio className="w-2.5 h-2.5 text-blue-400 animate-pulse-soft" />
                          Live
                        </span>
                      )}

                      {item.badge && !item.live && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 group-hover:text-slate-300">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer with Clearly Visible Logout Button */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 space-y-2.5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-600 border border-rose-500/25 transition-all shadow-xs"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out ({currentUser?.label || 'Account'})</span>
          </button>

          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 pt-1">
            <span>VisionTrack Prototype</span>
            <span className="font-mono text-[10px]">v1.0-DEMO</span>
          </div>
        </div>
      </aside>
    </>
  );
}

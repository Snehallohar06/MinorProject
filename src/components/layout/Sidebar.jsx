import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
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
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UNIVERSITY_INFO } from '../../data/mockData';

export function Sidebar({ isOpen, onClose }) {
  const { currentRoleId, currentUser } = useAuth();
  const location = useLocation();

  const navigationSections = [
    {
      title: 'Role Dashboards',
      items: [
        { name: 'Admin Dashboard', path: '/admin', icon: ShieldAlert, badge: 'Full Access' },
        { name: 'Transport Staff', path: '/staff', icon: Bus, badge: 'Live Ops' },
        { name: 'Parent Portal', path: '/parent', icon: Users, badge: 'Family' },
        { name: 'University Student', path: '/student', icon: GraduationCap, badge: 'Pass' },
      ],
    },
    {
      title: 'Academic & Fleet Management',
      items: [
        { name: 'Student Directory', path: '/students', icon: Users, highlight: true },
        { name: 'Bus & Route Timetables', path: '/buses', icon: Bus },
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
      title: 'Intelligence & Records',
      items: [
        { name: 'Transport Reports & Audit', path: '/reports', icon: FileBarChart2 },
        { name: 'System Settings', path: '/settings', icon: Settings },
      ],
    },
  ];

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

        {/* Current Active Role Indicator */}
        <div className="px-4 py-3 bg-slate-900/40 border-b border-slate-800/50">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="uppercase tracking-wider font-semibold text-[10px] text-slate-400">Active View</span>
            <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Sync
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
                  const isActive = location.pathname === item.path;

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
                            isActive
                              ? 'text-white'
                              : item.highlight
                              ? 'text-blue-400 group-hover:text-blue-300'
                              : 'text-slate-400 group-hover:text-slate-200'
                          }`}
                        />
                        <span className="truncate">{item.name}</span>
                      </div>

                      {item.live && (
                        <span className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded border border-rose-500/30">
                          <Radio className="w-2.5 h-2.5 animate-pulse text-rose-400" />
                          Live
                        </span>
                      )}

                      {item.badge && !item.live && (
                        <span
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                            isActive
                              ? 'bg-blue-700 text-blue-100'
                              : 'bg-slate-800 text-slate-400 group-hover:text-slate-300'
                          }`}
                        >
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

        {/* System Telemetry Footer */}
        <div className="p-4 border-t border-slate-800/80 bg-slate-950/40">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-medium">University Fleet</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> 4 Solapur Buses
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400 font-medium">Campus Gateway</span>
              <span className="text-blue-400 font-semibold truncate max-w-[110px]">MIT-VPU Campus</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

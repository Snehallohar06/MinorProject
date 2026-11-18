import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-200">
      {/* Sidebar navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area (offset by sidebar width on lg) */}
      <div className="lg:pl-72 flex flex-col flex-1 min-w-0">
        {/* Top Navigation */}
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        {/* Dynamic Page Outlet with smooth page transition */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <div key={location.pathname} className="page-transition">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/90 py-4 px-6 text-center text-xs text-slate-400 dark:text-slate-500 transition-colors">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>
              <strong className="text-slate-700 dark:text-slate-300 font-semibold">VisionTrack</strong> — Vision-Based Student Monitoring & University Bus Tracking System • MIT Vishwaprayag University
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              College Minor Project Prototype • Built with React & Vite
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

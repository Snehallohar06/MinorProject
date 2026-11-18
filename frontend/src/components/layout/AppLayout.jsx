import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const mainRef = useRef(null);
  const location = useLocation();

  // Smooth top scroll-progress indicator
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
      } else {
        setScrollProgress(0);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  // Automatic smooth scroll-reveal animations for cards & sections on every scrollable page
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

    const container = mainRef.current;
    if (!container) return;

    const targets = container.querySelectorAll('.obsidian-card, section, table');
    const viewportH = window.innerHeight;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('scroll-reveal-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      // Only animate elements below the initial fold so above-the-fold stays crisp & instant
      if (rect.top > viewportH * 0.88) {
        el.classList.add('scroll-reveal-init');
        el.style.transitionDelay = `${Math.min((idx % 4) * 55, 165)}ms`;
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#eef0f8] dark:bg-[#05040c] text-slate-800 dark:text-slate-100 flex flex-col relative transition-colors duration-300">
      {/* Top Glowing Scroll Progress Beam */}
      <div className="fixed top-0 left-0 right-0 h-[2.5px] z-50 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-violet-500 via-indigo-400 to-fuchsia-400 shadow-[0_0_12px_rgba(139,92,246,0.9)] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Cosmic Architectural Grid & Ambient Violet Aurora (Enhanced in BOTH Light & Dark Modes) */}
      <div className="fixed inset-0 cosmic-grid pointer-events-none z-0 opacity-90" />
      <div
        className="fixed top-0 inset-x-0 h-[440px] pointer-events-none z-0 opacity-75 dark:opacity-100 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 58% -12%, rgba(124, 58, 237, 0.22) 0%, rgba(99, 102, 241, 0.08) 45%, transparent 72%)',
        }}
      />
      <div
        className="fixed bottom-0 right-0 w-[520px] h-[520px] rounded-full pointer-events-none z-0 opacity-35 dark:opacity-45 blur-[130px]"
        style={{
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.26) 0%, transparent 70%)',
        }}
      />

      {/* Sidebar navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="lg:pl-72 flex flex-col flex-1 min-w-0 relative z-10">
        {/* Top Navigation */}
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        {/* Dynamic Page Outlet */}
        <main ref={mainRef} className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <div key={location.pathname} className="page-transition">
            <Outlet />
          </div>
        </main>

        {/* Minimal Beveled Glass Footer */}
        <footer className="border-t border-indigo-200/60 dark:border-white/[0.07] bg-white/75 dark:bg-[#080716]/75 backdrop-blur-xl py-4 px-6 text-center text-xs text-slate-500 dark:text-slate-400 transition-colors">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>
              <strong className="text-slate-800 dark:text-slate-200 font-semibold">VisionTrack</strong> — Smart Student Monitoring &amp; University Bus Tracking • MIT Vishwaprayag University
            </p>
            <p className="text-[11px] font-mono text-violet-600/80 dark:text-violet-400/80">
              v2.1 Obsidian 3D UI • MIT-VPU
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

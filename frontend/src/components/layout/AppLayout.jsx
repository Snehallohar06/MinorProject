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

  // Bi-directional repeatable scroll-reveal (animates smoothly both scrolling down & scrolling up)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });

    const container = mainRef.current;
    if (!container) return;

    const timer = setTimeout(() => {
      const targets = container.querySelectorAll('.obsidian-card, .liquid-glass, section, tbody tr');
      const viewportH = window.innerHeight;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const el = entry.target;
            if (entry.isIntersecting) {
              el.classList.add('scroll-reveal-visible');
            } else {
              el.classList.remove('scroll-reveal-visible');
              // Direction-aware exit so re-entering from top glides down, from bottom glides up
              if (entry.boundingClientRect.top < 0) {
                el.classList.add('scroll-reveal-from-top');
              } else {
                el.classList.remove('scroll-reveal-from-top');
              }
            }
          });
        },
        { threshold: 0.04, rootMargin: '-12px 0px -12px 0px' }
      );

      targets.forEach((el, idx) => {
        el.classList.add('scroll-reveal-init');
        el.style.transitionDelay = `${Math.min((idx % 3) * 28, 56)}ms`;
        const rect = el.getBoundingClientRect();
        if (rect.top < viewportH * 0.96 && rect.bottom > 0) {
          el.classList.add('scroll-reveal-visible');
        }
        observer.observe(el);
      });

      return () => observer.disconnect();
    }, 20);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#dce2f4] dark:bg-[#05040d] text-slate-800 dark:text-slate-100 flex flex-col relative">
      {/* Top Glowing Scroll Progress Beam */}
      <div className="fixed top-0 left-0 right-0 h-[2.5px] z-50 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-violet-500 via-indigo-400 to-fuchsia-400 shadow-[0_0_12px_rgba(139,92,246,0.9)] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Rich Multi-Tone Refraction Backdrop (Gives Liquid Glass Real Color to Refract in Both Light & Dark Modes) */}
      <div className="fixed inset-0 cosmic-grid pointer-events-none z-0 opacity-85" />
      <div
        className="fixed -top-24 left-1/4 w-[680px] h-[500px] rounded-full pointer-events-none z-0 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.42) 0%, rgba(99, 102, 241, 0.22) 48%, transparent 74%)',
        }}
      />
      <div
        className="fixed top-1/3 -right-24 w-[560px] h-[560px] rounded-full pointer-events-none z-0 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.34) 0%, rgba(168, 85, 247, 0.24) 50%, transparent 74%)',
        }}
      />
      <div
        className="fixed -bottom-24 left-10 w-[520px] h-[460px] rounded-full pointer-events-none z-0 blur-[120px]"
        style={{
          background:
            'radial-gradient(circle, rgba(236, 72, 153, 0.22) 0%, rgba(99, 102, 241, 0.26) 52%, transparent 76%)',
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

        {/* Liquid Glass Footer */}
        <footer className="footer-liquid-glass py-4 px-6 text-center text-xs text-slate-500 dark:text-slate-400 transition-colors">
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

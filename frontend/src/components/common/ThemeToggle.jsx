import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Monitor, Check } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle({ variant = 'segmented', className = '' }) {
  const { theme, setTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (variant === 'segmented') {
    return (
      <div
        className={`inline-flex items-center p-1 bg-slate-100/90 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.1] backdrop-blur-md rounded-full gap-0.5 ${className}`}
        role="group"
        aria-label="Theme mode selector"
      >
        <button
          type="button"
          onClick={() => setTheme('light')}
          className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 ${
            theme === 'light'
              ? 'bg-white text-violet-600 shadow-sm dark:bg-violet-600 dark:text-white'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
          title="Light theme"
          aria-label="Light theme"
        >
          <Sun className="w-3.5 h-3.5" />
          <span className="hidden sm:inline text-[11px]">Light</span>
        </button>

        <button
          type="button"
          onClick={() => setTheme('dark')}
          className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 ${
            theme === 'dark'
              ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-violet-glow'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
          title="Dark theme"
          aria-label="Dark theme"
        >
          <Moon className="w-3.5 h-3.5" />
          <span className="hidden sm:inline text-[11px]">Dark</span>
        </button>

        <button
          type="button"
          onClick={() => setTheme('system')}
          className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 ${
            theme === 'system'
              ? 'bg-white text-violet-600 shadow-sm dark:bg-white/15 dark:text-violet-300'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
          title="System default theme"
          aria-label="System default theme"
        >
          <Monitor className="w-3.5 h-3.5" />
          <span className="hidden sm:inline text-[11px]">Auto</span>
        </button>
      </div>
    );
  }

  const CurrentIcon = theme === 'system' ? Monitor : theme === 'dark' ? Moon : Sun;

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.07] rounded-full transition-colors focus:outline-none"
        aria-label={`Current theme: ${theme}. Click to change`}
        title={`Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)}`}
      >
        <CurrentIcon className="w-5 h-5" />
      </button>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-40 obsidian-card rounded-2xl shadow-glass py-1.5 z-50 animate-scale-in">
          <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Appearance
          </div>

          {[
            { id: 'light', label: 'Light', icon: Sun, iconClass: 'text-amber-500 dark:text-amber-400' },
            { id: 'dark', label: 'Dark', icon: Moon, iconClass: 'text-emerald-500 dark:text-emerald-400' },
            { id: 'system', label: 'System (Auto)', icon: Monitor, iconClass: 'text-slate-500 dark:text-slate-400' },
          ].map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTheme(opt.id);
                  setDropdownOpen(false);
                }}
                className={`w-full px-3 py-2 text-xs flex items-center justify-between text-left transition-colors ${
                  active
                    ? 'text-violet-600 dark:text-violet-300 font-bold bg-violet-50/70 dark:bg-violet-500/15'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.06] font-medium'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${opt.iconClass}`} />
                  <span>{opt.label}</span>
                </div>
                {active && <Check className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

import React from 'react';

export function Card({ children, className = '', hover = false, animate = false, ...props }) {
  return (
    <div
      className={`obsidian-card relative rounded-2xl text-slate-900 dark:text-slate-100 transition-all duration-300 ${
        hover ? 'obsidian-card-hover hover:-translate-y-1' : ''
      } ${animate ? 'animate-fade-in-up' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, icon: Icon, className = '' }) {
  return (
    <div
      className={`p-5 sm:p-6 border-b border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${className}`}
    >
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="w-9 h-9 rounded-xl bg-gradient-to-b from-violet-100 to-violet-50 dark:from-violet-500/25 dark:to-violet-600/10 border border-violet-300/60 dark:border-violet-400/30 text-violet-700 dark:text-violet-300 flex items-center justify-center shrink-0 mt-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_12px_-4px_rgba(124,58,237,0.35)]">
            <Icon className="w-4.5 h-4.5" />
          </div>
        )}
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardContent({ children, className = '' }) {
  return <div className={`p-5 sm:p-6 ${className}`}>{children}</div>;
}

import React from 'react';

export function Badge({ children, variant = 'default', size = 'md', dot = false, className = '' }) {
  const variantStyles = {
    default:
      'bg-white/65 dark:bg-white/[0.07] text-slate-700 dark:text-slate-200 border-white/85 dark:border-white/[0.14]',
    primary:
      'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 border-emerald-300/60 dark:border-emerald-400/35',
    success:
      'bg-emerald-500/12 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 border-emerald-300/60 dark:border-emerald-400/35',
    warning:
      'bg-amber-500/12 dark:bg-amber-500/20 text-amber-700 dark:text-amber-200 border-amber-300/60 dark:border-amber-400/35',
    danger:
      'bg-rose-500/12 dark:bg-rose-500/20 text-rose-700 dark:text-rose-200 border-rose-300/60 dark:border-rose-400/35',
    info:
      'bg-cyan-500/12 dark:bg-cyan-500/20 text-cyan-700 dark:text-cyan-200 border-cyan-300/60 dark:border-cyan-400/35',
    navy:
      'bg-obsidian-800/85 dark:bg-white/[0.1] text-slate-100 border-white/20',
    purple:
      'bg-purple-500/12 dark:bg-purple-500/20 text-purple-700 dark:text-purple-200 border-purple-300/60 dark:border-purple-400/35',
  };

  const sizeStyles = {
    sm: 'text-[11px] px-2.5 py-0.5',
    md: 'text-xs px-2.5 py-0.5 font-medium',
    lg: 'text-sm px-3 py-1 font-medium',
  };

  const dotColors = {
    default: 'bg-slate-400',
    primary: 'bg-emerald-500 shadow-[0_0_8px_#34d399]',
    success: 'bg-emerald-400 shadow-[0_0_8px_#34d399]',
    warning: 'bg-amber-400 shadow-[0_0_8px_#fbbf24]',
    danger: 'bg-rose-400 shadow-[0_0_8px_#fb7185]',
    info: 'bg-cyan-400 shadow-[0_0_8px_#22d3ee]',
    navy: 'bg-indigo-400',
    purple: 'bg-purple-400 shadow-[0_0_8px_#c084fc]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_2px_8px_-2px_rgba(0,0,0,0.14)] ${variantStyles[variant] || variantStyles.default} ${sizeStyles[size]} ${className}`}
    >
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant] || dotColors.default}`} />
      )}
      {children}
    </span>
  );
}

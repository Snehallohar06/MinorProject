import React from 'react';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  ...props
}) {
  const variantStyles = {
    primary:
      'bg-gradient-to-b from-violet-500 via-violet-600 to-indigo-700 hover:from-violet-400 hover:via-violet-500 hover:to-indigo-600 text-white border border-violet-300/30 btn-3d-primary',
    secondary:
      'bg-gradient-to-b from-white to-slate-100 dark:from-white/[0.09] dark:to-white/[0.03] hover:from-white hover:to-violet-50/70 dark:hover:from-white/[0.14] dark:hover:to-white/[0.06] text-slate-700 dark:text-slate-100 border border-slate-200/90 dark:border-white/[0.14] hover:border-violet-300 dark:hover:border-violet-400/40 backdrop-blur-md btn-3d-secondary',
    outline:
      'border border-violet-500/60 dark:border-violet-400/50 text-violet-600 dark:text-violet-300 hover:bg-violet-50 dark:hover:bg-violet-500/15 hover:border-violet-400 btn-3d-secondary',
    ghost:
      'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-white/[0.07] hover:text-slate-900 dark:hover:text-white active:scale-[0.98]',
    danger:
      'bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-400 hover:to-rose-600 text-white border border-rose-300/25 shadow-[0_3px_0_#881337,0_10px_22px_-6px_rgba(244,63,94,0.5),inset_0_1px_0_rgba(255,255,255,0.3)] active:translate-y-[2px]',
    dark:
      'bg-gradient-to-b from-obsidian-700 to-obsidian-900 hover:from-obsidian-700 hover:to-obsidian-800 text-white border border-white/15 btn-3d-secondary',
    success:
      'bg-gradient-to-b from-emerald-500 to-emerald-700 hover:from-emerald-400 hover:to-emerald-600 text-white border border-emerald-300/25 shadow-[0_3px_0_#065f46,0_10px_22px_-6px_rgba(16,185,129,0.5),inset_0_1px_0_rgba(255,255,255,0.3)] active:translate-y-[2px]',
  };

  const sizeStyles = {
    sm: 'text-xs px-3.5 py-1.5 rounded-full font-semibold gap-1.5',
    md: 'text-sm px-4 py-2 rounded-full font-semibold gap-2',
    lg: 'text-sm sm:text-base px-6 py-2.5 rounded-full font-semibold gap-2.5',
  };

  return (
    <button
      className={`inline-flex items-center justify-center tracking-tight transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant] || variantStyles.primary} ${sizeStyles[size]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <svg className="w-4 h-4 shrink-0 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />
      )}
      {children}
      {!loading && Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
    </button>
  );
}

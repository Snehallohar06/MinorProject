import React from 'react';
import { Card } from './Card';
import { TrendingUp, TrendingDown } from 'lucide-react';

export function StatCard({
  title,
  value,
  change,
  trend = 'up',
  changeLabel = 'vs last week',
  icon: Icon,
  iconColor = 'text-emerald-700 dark:text-emerald-300',
  iconBg = 'bg-emerald-50 dark:bg-emerald-500/15',
  badge,
  className = '',
}) {
  return (
    <Card hover className={`p-5 group overflow-hidden ${className}`}>
      {/* Subtle top-edge ambient sheen */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-bento-sheen opacity-60 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600 dark:text-slate-300 truncate">
            {title}
          </p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <h4 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {value}
            </h4>
            {badge && <span>{badge}</span>}
          </div>
        </div>
        {Icon && (
          <div
            className={`w-11 h-11 rounded-xl ${iconBg} ${iconColor} border border-black/5 dark:border-white/10 flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:shadow-[0_0_16px_rgba(5,150,105,0.4)]`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(change || changeLabel) && (
        <div className="relative mt-4 pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center text-xs text-slate-600 dark:text-slate-300 gap-1.5">
          {change && (
            <span
              className={`inline-flex items-center gap-0.5 font-semibold ${
                trend === 'up'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {trend === 'up' ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {change}
            </span>
          )}
          <span className="truncate">{changeLabel}</span>
        </div>
      )}
    </Card>
  );
}

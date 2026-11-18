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
  iconColor = 'text-blue-600',
  iconBg = 'bg-blue-50',
  badge,
  className = '',
}) {
  return (
    <Card hover className={`p-5 group transition-all duration-300 hover:-translate-y-0.5 ${className}`}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <div className="flex items-baseline gap-2">
            <h4 className="text-2xl font-bold tracking-tight text-slate-900">{value}</h4>
            {badge && <span>{badge}</span>}
          </div>
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-xl ${iconBg} ${iconColor} flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      {(change || changeLabel) && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center text-xs text-slate-500 gap-1.5">
          {change && (
            <span
              className={`inline-flex items-center gap-0.5 font-semibold ${
                trend === 'up' ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {trend === 'up' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
              {change}
            </span>
          )}
          <span>{changeLabel}</span>
        </div>
      )}
    </Card>
  );
}

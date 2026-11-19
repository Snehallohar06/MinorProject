import React from 'react';
import { NavLink } from 'react-router-dom';
import { ShieldAlert, Home, MapPin } from 'lucide-react';
import { Button } from '../components/common/Button';

export function NotFound() {
  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center text-center p-6 relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-violet-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative animate-fade-in-up">
        <span className="text-[120px] sm:text-[160px] font-black text-slate-200/70 dark:text-white/[0.04] leading-none select-none tracking-tighter">
          404
        </span>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 rounded-2xl bg-violet-500/15 border border-violet-400/35 text-violet-500 dark:text-violet-300 flex items-center justify-center shadow-violet-glow animate-float backdrop-blur-xl">
            <ShieldAlert className="w-10 h-10" />
          </div>
        </div>
      </div>

      <div className="animate-fade-in-up stagger-2 space-y-2 mt-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Route Not Found
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md leading-relaxed">
          The requested VisionTrack screen does not exist, has been moved, or requires different role permissions.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 mt-8 animate-fade-in-up stagger-3">
        <NavLink to="/admin">
          <Button variant="primary" icon={Home}>
            Return to Dashboard
          </Button>
        </NavLink>
        <NavLink to="/tracking">
          <Button variant="secondary" icon={MapPin}>
            Live Bus Tracking
          </Button>
        </NavLink>
      </div>
    </div>
  );
}

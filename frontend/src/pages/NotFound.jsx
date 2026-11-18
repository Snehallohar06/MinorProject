import React from 'react';
import { NavLink } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home, MapPin, Bus } from 'lucide-react';
import { Button } from '../components/common/Button';

export function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center p-6 relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Animated 404 number */}
      <div className="relative animate-fade-in-up">
        <span className="text-[120px] sm:text-[160px] font-black text-slate-100 leading-none select-none tracking-tighter">
          404
        </span>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-rose-50 to-rose-100 text-rose-600 flex items-center justify-center shadow-lg shadow-rose-500/10 border border-rose-200/60 animate-float">
            <ShieldAlert className="w-10 h-10" />
          </div>
        </div>
      </div>

      <div className="animate-fade-in-up stagger-2 space-y-2 mt-2">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Page Not Found
        </h2>
        <p className="text-sm text-slate-500 max-w-md leading-relaxed">
          The requested VisionTrack screen or resource does not exist, has been moved, or you may not have permission to access it.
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

      {/* Helpful links */}
      <div className="mt-10 animate-fade-in-up stagger-4 text-xs text-slate-400 space-y-1">
        <p>Quick links:</p>
        <div className="flex items-center gap-4">
          <NavLink to="/students" className="text-blue-600 hover:text-blue-700 hover:underline font-medium transition-colors">
            Student Directory
          </NavLink>
          <span className="text-slate-300">•</span>
          <NavLink to="/buses" className="text-blue-600 hover:text-blue-700 hover:underline font-medium transition-colors">
            Bus Management
          </NavLink>
          <span className="text-slate-300">•</span>
          <NavLink to="/reports" className="text-blue-600 hover:text-blue-700 hover:underline font-medium transition-colors">
            Reports
          </NavLink>
        </div>
      </div>
    </div>
  );
}

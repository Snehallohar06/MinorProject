import React from 'react';
import { NavLink } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { Button } from '../components/common/Button';

export function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Page Not Found</h2>
      <p className="text-sm text-slate-500 max-w-md mt-1 mb-6">
        The requested VisionTrack screen or resource does not exist or has moved.
      </p>
      <NavLink to="/admin">
        <Button variant="primary" icon={Home}>
          Return to Dashboard
        </Button>
      </NavLink>
    </div>
  );
}

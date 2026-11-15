import React from 'react';
import { GraduationCap, QrCode, Bus, Clock, ShieldCheck, MapPin } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { NavLink } from 'react-router-dom';

export function StudentDashboard() {
  return (
    <div className="space-y-6 max-w-4xl">
      {/* Student ID Card / Digital Transit Pass */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <img
              src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80"
              alt="Student"
              className="w-24 h-24 rounded-2xl object-cover ring-4 ring-blue-500/40 shadow-lg"
            />
            <div className="space-y-1">
              <Badge variant="primary" className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                Active Student Transit Pass
              </Badge>
              <h2 className="text-2xl font-black tracking-tight text-white">Leo Jenkins</h2>
              <p className="text-sm text-slate-300">Class 8th • Section B • Roll No: 18</p>
              <p className="text-xs font-mono text-blue-400">Student ID: VT-2026-081</p>
            </div>
          </div>

          <div className="p-4 bg-white rounded-2xl text-slate-900 flex flex-col items-center shadow-lg">
            <QrCode className="w-20 h-20 text-slate-900" />
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-500 mt-1">
              SCAN / BIO-VERIFY
            </span>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-300">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Assigned Bus</span>
            <span className="font-semibold text-white">Route 4A (BUS-01)</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Assigned Stop</span>
            <span className="font-semibold text-white">Oakwood Heights Blvd</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Biometric ID</span>
            <span className="font-semibold text-emerald-400">Face Enrolled ✓</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Pass Validity</span>
            <span className="font-semibold text-white">Academic Year 2026-27</span>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Track My School Bus</h4>
            <p className="text-xs text-slate-500 mt-0.5">Check current vehicle location and arrival ETA</p>
          </div>
          <NavLink to="/tracking">
            <Button variant="primary" size="sm" icon={MapPin}>
              Live Map
            </Button>
          </NavLink>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Attendance Log</h4>
            <p className="text-xs text-slate-500 mt-0.5">Review full monthly boarding stamps</p>
          </div>
          <NavLink to="/reports">
            <Button variant="secondary" size="sm">
              My Records
            </Button>
          </NavLink>
        </Card>
      </div>
    </div>
  );
}

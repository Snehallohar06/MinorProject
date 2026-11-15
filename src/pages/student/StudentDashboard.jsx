import React from 'react';
import { NavLink } from 'react-router-dom';
import { GraduationCap, QrCode, Bus, Clock, ShieldCheck, MapPin, FileText, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';

export function StudentDashboard() {
  const { students, buses } = useTransport();

  const student = students.find(s => s.id === 'MITVPU-2024-CSE-042') || students[0];
  const bus = buses.find(b => b.id === student.assignedBus) || buses[0];

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Student Digital University Transit Pass */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <img
              src={student.avatar}
              alt="University Student"
              className="w-24 h-24 rounded-2xl object-cover ring-4 ring-blue-500/40 shadow-lg"
            />
            <div className="space-y-1">
              <Badge variant="primary" className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                MIT Vishwaprayag University • Student Pass (Demo)
              </Badge>
              <h2 className="text-2xl font-black tracking-tight text-white">{student.name}</h2>
              <p className="text-sm text-slate-300 font-medium">
                {student.course} • {student.semester} ({student.academicYear})
              </p>
              <p className="text-xs font-mono text-blue-400">Student ID: {student.id}</p>
            </div>
          </div>

          <div className="p-4 bg-white rounded-2xl text-slate-900 flex flex-col items-center shadow-lg">
            <QrCode className="w-20 h-20 text-slate-900" />
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-500 mt-1">
              BIO-VERIFY (DEMO)
            </span>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-300">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Assigned Bus</span>
            <span className="font-semibold text-white">{student.assignedBus} ({student.assignedRoute})</span>
            <span className="text-[10px] text-slate-400 block font-mono">{bus.vehicleNumber} (Sample)</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Designated Pickup</span>
            <span className="font-semibold text-white">{student.pickupStop}</span>
            <span className="text-[10px] text-blue-400 block font-mono">{student.scheduledTime}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Biometric Status</span>
            <span className="font-semibold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Face Enrolled (Demo)
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase">Academic Session</span>
            <span className="font-semibold text-white">2026-2027</span>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900">Track University Bus (Simulated GPS)</h4>
            <p className="text-xs text-slate-500 mt-0.5">Check simulated GPS location and arrival ETA for {student.assignedBus}</p>
          </div>
          <NavLink to="/tracking">
            <Button variant="primary" size="sm" icon={MapPin}>
              Simulated Map
            </Button>
          </NavLink>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900">My Boarding Records</h4>
            <p className="text-xs text-slate-500 mt-0.5">Review sample biometric boarding and campus departure stamps</p>
          </div>
          <NavLink to="/boarding-records">
            <Button variant="secondary" size="sm" icon={FileText}>
              Sample Logs
            </Button>
          </NavLink>
        </Card>
      </div>
    </div>
  );
}

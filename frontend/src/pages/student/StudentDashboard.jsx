import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  QrCode,
  Bus,
  Clock,
  MapPin,
  FileText,
  CheckCircle2,
  Printer,
  ScanFace,
  Loader2
} from 'lucide-react';
import { Card, CardHeader } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [bus, setBus] = useState(null);
  const [digitalPass, setDigitalPass] = useState(null);
  const [studentRecords, setStudentRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = localStorage.getItem('visiontrack_token');
        const res = await fetch(`${API_BASE}/student/dashboard`, {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch student dashboard (${res.status})`);
        }

        const json = await res.json();
        const data = json.data || json;

        setStudent(data.student || null);
        setBus(data.bus || null);
        setDigitalPass(data.digitalPass || null);
        setStudentRecords(data.boardingRecords || []);
      } catch (err) {
        console.error('StudentDashboard fetch error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const handlePrintPass = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 animate-spin" />
          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Loading student dashboard…</p>
        </div>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-2">
          <p className="text-sm text-rose-600 dark:text-rose-400 font-semibold">Failed to load dashboard</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{error || 'No student data available.'}</p>
        </div>
      </div>
    );
  }

  // Safe fallback for bus data
  const busData = bus || {};

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-300/60 dark:border-emerald-400/30">
            MIT Vishwaprayag University • Student Portal
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1.5">
            University Student Transit Profile &amp; Digital Pass
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Personal academic transport credentials, assigned Solapur route schedule, and boarding stamps.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" icon={Printer} onClick={handlePrintPass}>
            Print Pass
          </Button>
          <NavLink to="/tracking">
            <Button variant="primary" size="sm" icon={MapPin}>
              Track Bus Live
            </Button>
          </NavLink>
        </div>
      </div>

      {/* Holographic Obsidian-Emerald Digital Transit Pass */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0b1320] text-white p-6 sm:p-8 border border-emerald-400/25 shadow-glass print:border-slate-900 print:text-slate-900 print:bg-none print:shadow-none">
        {/* Ambient cosmic sheen */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-45 blur-[80px]"
          style={{
            background:
              'radial-gradient(circle, rgba(16, 185, 129, 0.5) 0%, rgba(13, 148, 136, 0.25) 50%, transparent 72%)',
          }}
        />
        <div className="pointer-events-none absolute inset-0 animate-shimmer opacity-35" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <img
              src={student.avatar}
              alt="University Student"
              className="w-24 h-24 rounded-2xl object-cover ring-2 ring-emerald-400/50 shadow-[0_0_15px_rgba(5,150,105,0.3)] shrink-0"
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <Badge variant="primary" className="bg-emerald-500/20 text-emerald-200 border-emerald-400/35">
                  MIT-VPU Transit Pass
                </Badge>
                <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full">
                  Active Enrolled
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {student.name}
              </h2>
              <p className="text-sm text-emerald-200 font-medium">
                {student.course} • <span className="text-teal-200/80">{student.department}</span>
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5 text-xs text-teal-200/75">
                <span className="font-mono text-emerald-300 font-semibold">{student.id}</span>
                <span>•</span>
                <span>
                  {student.academicYear} • {student.semester}
                </span>
                {student.specialization && (
                  <>
                    <span>•</span>
                    <span className="text-cyan-300 font-medium">{student.specialization}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="preserve-light p-4 bg-white rounded-2xl text-slate-900 flex flex-col items-center shadow-[0_14px_30px_-8px_rgba(0,0,0,0.5),inset_0_1.5px_0_rgba(255,255,255,1)] shrink-0">
            <QrCode className="w-20 h-20 text-slate-900" />
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-600 mt-1">
              BIO-PASS / RFID
            </span>
          </div>
        </div>

        {/* Transit Pass Details Strip */}
        <div className="relative z-10 mt-6 pt-6 border-t border-white/[0.1] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-teal-200/80">
          <div>
            <span className="text-teal-300/60 block text-[10px] uppercase font-bold">Assigned Bus</span>
            <span className="font-bold text-white text-sm">{student.assignedBus}</span>
            <span className="text-[11px] text-emerald-300 block">{student.assignedRoute}</span>
            <span className="text-[10px] text-teal-200/60 font-mono">{busData.vehicleNumber || 'N/A'}</span>
          </div>

          <div>
            <span className="text-teal-300/60 block text-[10px] uppercase font-bold">Pickup Stop</span>
            <span className="font-bold text-white text-sm">{student.pickupStop}</span>
            <span className="text-[11px] text-emerald-300 block font-mono">
              Scheduled: {student.scheduledTime}
            </span>
            <span className="text-[10px] text-teal-200/60">Seat: {student.seatNumber}</span>
          </div>

          <div>
            <span className="text-teal-300/60 block text-[10px] uppercase font-bold">Biometrics</span>
            <span className="font-semibold text-emerald-400 flex items-center gap-1 text-sm mt-0.5">
              <CheckCircle2 className="w-4 h-4" /> Face Enrolled
            </span>
            <span className="text-[10px] text-teal-200/60 block mt-0.5">Benchmark 99.4%</span>
          </div>

          <div>
            <span className="text-teal-300/60 block text-[10px] uppercase font-bold">Academic Session</span>
            <span className="font-bold text-white text-sm">2026-2027</span>
            <span className="text-[10px] text-teal-200/60 block">Semester I Validation</span>
            <span className="text-[10px] text-emerald-300 font-mono">Verified ✓</span>
          </div>
        </div>
      </div>

      {/* Bento Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card hover className="p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Morning Boarding Status
          </p>
          <div className="flex items-center gap-2 mt-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <span className="text-lg font-extrabold text-slate-900 dark:text-white">
              {student.lastBoardingTime !== '—' ? student.lastBoardingTime : student.scheduledTime}
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            Logged at doorway terminal: {student.pickupStop}
          </p>
        </Card>

        <Card hover className="p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Campus Arrival ETA
          </p>
          <div className="flex items-center gap-2 mt-2">
            <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300 font-mono">
              08:10 AM
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            MIT-VPU Central Porch • On Schedule
          </p>
        </Card>

        <Card hover className="p-5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Assigned Crew
          </p>
          <div className="flex items-center gap-2 mt-2">
            <Bus className="w-5 h-5 text-indigo-500 dark:text-indigo-400 shrink-0" />
            <span className="text-sm font-bold text-slate-800 dark:text-white">{busData.driverName || 'N/A'}</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 font-mono mt-1">
            Phone: {busData.driverPhone || 'N/A'}
          </p>
        </Card>
      </div>

      {/* Travel History Table */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Personal Transit & Boarding History"
          subtitle={`Biometric verification records for ${student.name} (${student.id})`}
          action={
            <NavLink to="/boarding-records">
              <Button variant="secondary" size="sm" icon={FileText}>
                View My Travel Records
              </Button>
            </NavLink>
          }
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50/80 dark:bg-white/[0.03] text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-100 dark:border-white/[0.06] text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">Record ID</th>
                <th className="py-3.5 px-4">Event &amp; Stop</th>
                <th className="py-3.5 px-4">Bus &amp; Route</th>
                <th className="py-3.5 px-4">Verification Method</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05] text-slate-700 dark:text-slate-300">
              {studentRecords.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-600 dark:text-slate-400 text-xs">
                    No travel records found for this student.
                  </td>
                </tr>
              ) : (
                studentRecords.map((r) => (
                  <tr
                    key={r.id || r._id}
                    className="hover:bg-slate-50/80 dark:hover:bg-violet-500/[0.06] transition-colors"
                  >
                    <td className="py-3.5 px-4 sm:px-6 font-mono text-xs text-slate-600 dark:text-slate-400 font-medium">
                      {r.id || r._id}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{r.eventType}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">{r.stopName}</div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                      <div>{r.busId}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 font-normal">{r.routeNumber}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                        <ScanFace className="w-3.5 h-3.5" />
                        {r.method}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <span className="font-mono font-bold text-slate-900 dark:text-white text-xs">
                        {r.timestamp}
                      </span>
                      <span className="text-[10px] text-slate-600 dark:text-slate-400 block font-medium">{r.date}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

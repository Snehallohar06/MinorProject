import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  GraduationCap,
  QrCode,
  Bus,
  Clock,
  ShieldCheck,
  MapPin,
  FileText,
  CheckCircle2,
  Printer,
  Download,
  Calendar,
  ScanFace,
  User,
  ArrowRight,
  Info
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';

export function StudentDashboard() {
  const { students, buses, boardingRecords } = useTransport();

  // Student persona Aryan Kulkarni
  const student = students.find(s => s.id === 'MITVPU-2024-CSE-042') || students[0];
  const bus = buses.find(b => b.id === student.assignedBus) || buses[0];

  const studentRecords = boardingRecords.filter(r => r.studentId === student.id);

  const handlePrintPass = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Top Banner with Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
              MIT Vishwaprayag University • Student Portal
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
            University Student Transit Profile & Digital Pass
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Personal academic transport credentials, assigned Solapur route schedule, and boarding stamps.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" icon={Printer} onClick={handlePrintPass}>
            Print Transport Pass
          </Button>
          <NavLink to="/tracking">
            <Button variant="primary" size="sm" icon={MapPin}>
              Track Bus Live
            </Button>
          </NavLink>
        </div>
      </div>

      {/* Student Digital University Transit Pass Card (Printable) */}
      <div className="bg-gradient-to-r from-slate-950 via-[#0B132B] to-blue-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden print:border-slate-900 print:text-slate-900 print:bg-none print:shadow-none">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <img
              src={student.avatar}
              alt="University Student"
              className="w-24 h-24 rounded-2xl object-cover ring-4 ring-blue-500/40 shadow-lg shrink-0"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <Badge variant="primary" className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                  MIT-VPU University Transit Pass (Demo)
                </Badge>
                <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  Active Enrolled
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">{student.name}</h2>
              <p className="text-sm text-blue-200 font-medium">
                {student.course} • <span className="text-slate-300">{student.department}</span>
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5 text-xs text-slate-300">
                <span className="font-mono text-blue-400 font-semibold">{student.id}</span>
                <span>•</span>
                <span>{student.academicYear} • {student.semester}</span>
                {student.specialization && (
                  <>
                    <span>•</span>
                    <span className="text-cyan-300 font-medium">{student.specialization}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 bg-white rounded-2xl text-slate-900 flex flex-col items-center shadow-lg shrink-0">
            <QrCode className="w-20 h-20 text-slate-900" />
            <span className="text-[10px] font-mono font-bold tracking-wider text-slate-500 mt-1">
              BIO-PASS / RFID (DEMO)
            </span>
          </div>
        </div>

        {/* Transit Pass Details Strip */}
        <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-300">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Assigned Bus</span>
            <span className="font-bold text-white text-sm">{student.assignedBus}</span>
            <span className="text-[11px] text-blue-300 block">{student.assignedRoute}</span>
            <span className="text-[10px] text-slate-400 font-mono">{bus.vehicleNumber} (Sample)</span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Designated Pickup Stop</span>
            <span className="font-bold text-white text-sm">{student.pickupStop}</span>
            <span className="text-[11px] text-blue-300 block font-mono">Scheduled: {student.scheduledTime}</span>
            <span className="text-[10px] text-slate-400">Seat: {student.seatNumber}</span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Doorway Biometrics</span>
            <span className="font-semibold text-emerald-400 flex items-center gap-1 text-sm mt-0.5">
              <CheckCircle2 className="w-4 h-4" /> Face Enrolled (Demo)
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">Confidence benchmark 99.4%</span>
          </div>

          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Academic Session</span>
            <span className="font-bold text-white text-sm">2026-2027</span>
            <span className="text-[10px] text-slate-400 block">Semester I Transit Validation</span>
            <span className="text-[10px] text-blue-300 font-mono">Status: Verified ✓</span>
          </div>
        </div>
      </div>

      {/* Transit Status & Bus Schedule Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Morning Boarding Status</p>
          <div className="flex items-center gap-2 mt-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-base font-extrabold text-slate-900">
              {student.lastBoardingTime !== '—' ? student.lastBoardingTime : student.scheduledTime}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Logged at doorway terminal: {student.pickupStop}
          </p>
        </Card>

        <Card className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Campus Arrival ETA</p>
          <div className="flex items-center gap-2 mt-2">
            <Clock className="w-5 h-5 text-blue-600 shrink-0" />
            <span className="text-base font-extrabold text-blue-600 font-mono">08:10 AM</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            MIT-VPU Central Porch • On Schedule (Demo)
          </p>
        </Card>

        <Card className="p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Assigned Crew</p>
          <div className="flex items-center gap-2 mt-2">
            <Bus className="w-5 h-5 text-indigo-600 shrink-0" />
            <span className="text-sm font-bold text-slate-800">{bus.driverName} (Sample)</span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Phone: {bus.driverPhone} (Sample)
          </p>
        </Card>
      </div>

      {/* Student Personal Travel History Table */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Personal Transit & Boarding History"
          subtitle={`Biometric verification records for student ${student.name} (${student.id})`}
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
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Record ID</th>
                <th className="py-3 px-4">Event & Stop</th>
                <th className="py-3 px-4">Bus & Route</th>
                <th className="py-3 px-4">Verification Method</th>
                <th className="py-3 px-4 sm:px-6 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {studentRecords.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-400 text-xs">
                    No travel records found for this student.
                  </td>
                </tr>
              ) : (
                studentRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 sm:px-6 font-mono text-xs text-slate-400">
                      {r.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{r.eventType}</div>
                      <div className="text-[11px] text-slate-500">{r.stopName}</div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      <div>{r.busId}</div>
                      <div className="text-[11px] text-slate-400 font-normal">{r.routeNumber}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                        <ScanFace className="w-3.5 h-3.5" />
                        {r.method}
                      </span>
                    </td>
                    <td className="py-3 px-4 sm:px-6 text-right">
                      <span className="font-mono font-bold text-slate-900 text-xs">{r.timestamp}</span>
                      <span className="text-[10px] text-slate-400 block">{r.date}</span>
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

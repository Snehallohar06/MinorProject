import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Users,
  Bus,
  ScanFace,
  Clock,
  ShieldCheck,
  MapPin,
  ArrowRight,
  Fingerprint,
  Radio,
  FileSpreadsheet,
  GraduationCap,
  Calendar
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';
import { MOCK_STATS, UNIVERSITY_INFO } from '../../data/mockData';

export function AdminDashboard() {
  const { students, buses, boardingRecords } = useTransport();

  const activeBusesCount = buses.filter(b => b.status === 'In Transit').length;

  return (
    <div className="space-y-6">
      {/* Banner / Welcome */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B132B] via-slate-900 to-blue-950 p-6 sm:p-8 text-white shadow-lg border border-slate-800">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-500/30">
            <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            MIT Vishwaprayag University • Fleet Telemetry & Biometrics
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Central University Transport Operations
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            Real-time biometric student boarding verification, OpenStreetMap live bus tracking, and passenger manifest management across Solapur transit routes.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <NavLink to="/tracking">
              <Button variant="primary" icon={MapPin}>
                Open Live GPS Map
              </Button>
            </NavLink>
            <NavLink to="/students">
              <Button variant="secondary" icon={Users}>
                Student Directory ({students.length})
              </Button>
            </NavLink>
            <NavLink to="/buses">
              <Button variant="secondary" icon={Bus}>
                Bus & Timetables
              </Button>
            </NavLink>
          </div>
        </div>

        {/* Decorative background shape */}
        <div className="absolute right-0 bottom-0 translate-x-10 translate-y-10 opacity-10 pointer-events-none">
          <ScanFace className="w-80 h-80 text-blue-400" />
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="University Students"
          value={students.length}
          change="+4.2%"
          trend="up"
          changeLabel="enrolled in transit"
          icon={GraduationCap}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Active University Buses"
          value={`${activeBusesCount} / ${buses.length}`}
          badge={<Badge variant="success">All Operating</Badge>}
          changeLabel="4 Solapur routes live"
          icon={Bus}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
        />
        <StatCard
          title="Face ID AI Precision"
          value={MOCK_STATS.faceRecognitionAccuracy}
          change="99.2%"
          trend="up"
          changeLabel="2.4% fingerprint fallback"
          icon={ScanFace}
          iconColor="text-indigo-600"
          iconBg="bg-indigo-50"
        />
        <StatCard
          title="Fleet On-Time Index"
          value={MOCK_STATS.onTimePerformance}
          change="+1.1%"
          trend="up"
          changeLabel="vs campus arrival target"
          icon={Clock}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
        />
      </div>

      {/* Two Column Layout: Recent Biometric Boardings & Active Fleet Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Boarding Stream */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader
              title="Recent Student Boarding & Departure Events"
              subtitle="Real-time biometric event feed from on-bus edge cameras and fingerprint scanners"
              action={
                <NavLink to="/boarding-records">
                  <Button variant="ghost" size="sm" icon={ArrowRight} iconPosition="right">
                    View All Records
                  </Button>
                </NavLink>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50/80 text-slate-500 font-semibold border-b border-slate-100 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 sm:px-6">Student</th>
                    <th className="py-3 px-4">Bus / Route</th>
                    <th className="py-3 px-4">Stop / Chowk</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4 sm:px-6 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {boardingRecords.slice(0, 5).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 sm:px-6">
                        <div className="font-semibold text-slate-900">{log.studentName}</div>
                        <div className="text-[11px] text-blue-600 font-mono">{log.studentId}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-slate-800">{log.busId}</span>
                        <span className="text-[11px] text-slate-400 block">{log.routeNumber}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{log.stopName}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          {log.method.includes('Face') ? (
                            <ScanFace className="w-3.5 h-3.5 text-blue-600" />
                          ) : (
                            <Fingerprint className="w-3.5 h-3.5 text-amber-600" />
                          )}
                          <span className="text-xs">{log.method}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 sm:px-6 text-right">
                        <span className="font-mono text-slate-900 font-semibold">{log.timestamp}</span>
                        <span className="text-[10px] text-slate-400 block">{log.eventType}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Column: Fleet Live Status */}
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="University Fleet Status"
              subtitle="4 Solapur routes in transit"
              action={
                <NavLink to="/tracking">
                  <Button variant="ghost" size="sm">
                    Map View
                  </Button>
                </NavLink>
              }
            />
            <CardContent className="space-y-3.5">
              {buses.map((bus) => (
                <div
                  key={bus.id}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
                        {bus.id}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 leading-tight">
                          {bus.routeNumber}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-mono">{bus.vehicleNumber}</p>
                      </div>
                    </div>
                    <Badge variant={bus.status === 'In Transit' ? 'primary' : 'default'} size="sm">
                      {bus.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-200/60 text-slate-600">
                    <div>
                      <span className="text-slate-400">Next: </span>
                      <span className="font-semibold text-slate-800">{bus.nextStop}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400">ETA: </span>
                      <span className="font-mono font-semibold text-blue-600">{bus.etaNextStop}</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Notice */}
          <Card className="p-4 bg-gradient-to-br from-blue-50/70 to-slate-50 border-blue-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2">
              Timetable Validity Note
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Timings apply from <strong className="text-slate-800">24 August 2026 to 12 September 2026</strong>. Route stop schedules are stored as supplied university baseline schedules.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

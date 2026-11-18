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
  Calendar,
  Info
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
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B132B] via-slate-900 to-blue-950 dark:from-slate-900 dark:via-blue-950/80 dark:to-indigo-950/80 p-6 sm:p-8 text-white shadow-lg border border-slate-800 dark:border-blue-500/30 dark:shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-500/30">
            <span className="w-2 h-2 rounded-full bg-blue-400"></span>
            MIT Vishwaprayag University • Frontend Prototype (Demo Mode)
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            University Transport Operations Console
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            Demonstration prototype for student monitoring, OpenStreetMap simulated bus tracking, and passenger manifest management across Solapur transit corridors.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <NavLink to="/tracking">
              <Button variant="primary" icon={MapPin}>
                Simulated GPS Map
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

      {/* KPI Stats Grid - Promotional percentage growth claims removed */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="University Students"
          value={students.length}
          changeLabel="Sample Enrolment Metric"
          icon={GraduationCap}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatCard
          title="University Buses"
          value={`${activeBusesCount} / ${buses.length}`}
          badge={<Badge variant="navy">Demo Fleet</Badge>}
          changeLabel="4 Solapur Sample Routes"
          icon={Bus}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
        />
        <StatCard
          title="Face ID AI Accuracy"
          value="99.2%"
          changeLabel="Offline Prototype Benchmark"
          icon={ScanFace}
          iconColor="text-indigo-600"
          iconBg="bg-indigo-50"
        />
        <StatCard
          title="Schedule Adherence"
          value="98.1%"
          changeLabel="Sample Timetable Metric"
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
              subtitle="Demonstration event feed using sample records"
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
                <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 sm:px-6">Student</th>
                    <th className="py-3 px-4">Bus / Route</th>
                    <th className="py-3 px-4">Stop / Chowk</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4 sm:px-6 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {boardingRecords.slice(0, 5).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-4 sm:px-6">
                        <div className="font-semibold text-slate-900 dark:text-white">{log.studentName}</div>
                        <div className="text-[11px] text-blue-600 dark:text-blue-400 font-mono">{log.studentId}</div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-slate-800 dark:text-slate-200">{log.busId}</span>
                        <span className="text-[11px] text-slate-400 block">{log.routeNumber}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{log.stopName}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          {log.method.includes('Face') || log.method.includes('Prototype') ? (
                            <ScanFace className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          ) : (
                            <Fingerprint className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          )}
                          <span className="text-xs">{log.method}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 sm:px-6 text-right">
                        <span className="font-mono text-slate-900 dark:text-white font-semibold">{log.timestamp}</span>
                        <span className="text-[10px] text-slate-400 block">{log.eventType} (Demo)</span>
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
              title="University Fleet (Demo Mode)"
              subtitle="4 Solapur sample routes"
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
                  className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                        {bus.id}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                          {bus.routeNumber}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-mono">{bus.vehicleNumber}</p>
                      </div>
                    </div>
                    <Badge variant={bus.status === 'In Transit' ? 'primary' : 'default'} size="sm">
                      {bus.status} (Demo)
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-200/60 dark:border-slate-700/60 text-slate-600 dark:text-slate-300">
                    <div>
                      <span className="text-slate-400">Next: </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{bus.nextStop}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400">ETA: </span>
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{bus.etaNextStop}</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Prototype Transparency Notice */}
          <Card className="p-4 bg-gradient-to-br from-blue-50/70 to-slate-50 dark:from-slate-900 dark:to-blue-950/40 border-blue-100 dark:border-blue-900/60">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 mb-2 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Prototype Context Note
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This application is an offline frontend demonstration prototype for MIT Vishwaprayag University. GPS positions, camera detection feeds, student logs, and driver information are simulated demo data.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Users,
  Bus,
  ScanFace,
  Clock,
  MapPin,
  ArrowRight,
  Fingerprint,
  GraduationCap,
  Info,
  Radio,
  Sparkles
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';

export function AdminDashboard() {
  const { students, buses, boardingRecords } = useTransport();

  const activeBusesCount = buses.filter((b) => b.status === 'In Transit').length;

  return (
    <div className="space-y-6">
      {/* Hero Command Banner — Inspired by Obsidian Bento & Eclipse Glow */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0a081d] p-6 sm:p-8 lg:p-9 text-white border border-white/[0.1] shadow-glass">
        {/* Radiant violet-indigo eclipse arc glow on right */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 w-[440px] h-[440px] rounded-full opacity-55 blur-[70px]"
          style={{
            background:
              'radial-gradient(circle, rgba(167, 139, 250, 0.7) 0%, rgba(99, 102, 241, 0.35) 45%, transparent 72%)',
          }}
        />
        <div
          className="pointer-events-none absolute -right-16 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-violet-300/20 shadow-[inset_0_0_50px_rgba(139,92,246,0.3)] opacity-60 hidden md:block"
        />

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 text-violet-200 text-xs font-semibold border border-violet-400/30 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-pulse" />
            MIT Vishwaprayag University • Command Center
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light tracking-[-0.025em] text-white leading-tight">
            All of your university transit{' '}
            <strong className="font-extrabold bg-gradient-to-r from-white via-violet-200 to-indigo-300 bg-clip-text text-transparent">
              in one place.
            </strong>
          </h2>

          <p className="text-xs sm:text-sm text-indigo-200/75 leading-relaxed max-w-xl">
            Real-time student monitoring, live OpenStreetMap GPS telemetry, and biometric doorway boarding management across all Solapur corridors.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <NavLink to="/tracking">
              <Button variant="primary" icon={MapPin}>
                Live GPS Map
              </Button>
            </NavLink>
            <NavLink to="/students">
              <Button
                variant="secondary"
                className="!bg-white/[0.06] !text-white !border-white/[0.14] hover:!bg-white/[0.12]"
                icon={Users}
              >
                Student Directory ({students.length})
              </Button>
            </NavLink>
            <NavLink to="/buses">
              <Button
                variant="secondary"
                className="!bg-white/[0.06] !text-white !border-white/[0.14] hover:!bg-white/[0.12]"
                icon={Bus}
              >
                Bus &amp; Timetables
              </Button>
            </NavLink>
          </div>
        </div>
      </div>

      {/* Bento KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="University Students"
          value={students.length}
          changeLabel="Sample Enrolment Metric"
          icon={GraduationCap}
          iconColor="text-violet-600 dark:text-violet-300"
          iconBg="bg-violet-50 dark:bg-violet-500/15"
        />
        <StatCard
          title="University Buses"
          value={`${activeBusesCount} / ${buses.length}`}
          badge={<Badge variant="primary" size="sm" dot>Demo Fleet</Badge>}
          changeLabel="4 Solapur Sample Routes"
          icon={Bus}
          iconColor="text-emerald-600 dark:text-emerald-400"
          iconBg="bg-emerald-50 dark:bg-emerald-500/15"
        />
        <StatCard
          title="Face ID AI Accuracy"
          value="99.2%"
          changeLabel="Offline Prototype Benchmark"
          icon={ScanFace}
          iconColor="text-indigo-600 dark:text-indigo-300"
          iconBg="bg-indigo-50 dark:bg-indigo-500/15"
        />
        <StatCard
          title="Schedule Adherence"
          value="98.1%"
          changeLabel="Sample Timetable Metric"
          icon={Clock}
          iconColor="text-amber-600 dark:text-amber-300"
          iconBg="bg-amber-50 dark:bg-amber-500/15"
        />
      </div>

      {/* Two Column Bento Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Recent Boarding Stream */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="overflow-hidden">
            <CardHeader
              title="Recent Student Boarding & Departure Events"
              subtitle="Live biometric doorway event feed using sample records"
              icon={Sparkles}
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
                <thead className="bg-slate-50/80 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-100 dark:border-white/[0.06] text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 sm:px-6">Student</th>
                    <th className="py-3.5 px-4">Bus / Route</th>
                    <th className="py-3.5 px-4">Stop / Chowk</th>
                    <th className="py-3.5 px-4">Method</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05] text-slate-700 dark:text-slate-300">
                  {boardingRecords.slice(0, 5).map((log) => (
                    <tr
                      key={log.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-violet-500/[0.06] transition-colors"
                    >
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="font-semibold text-slate-900 dark:text-white">{log.studentName}</div>
                        <div className="text-[11px] text-violet-600 dark:text-violet-400 font-mono">
                          {log.studentId}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">{log.busId}</span>
                        <span className="text-[11px] text-slate-400 block">{log.routeNumber}</span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{log.stopName}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/[0.08]">
                          {log.method.includes('Face') || log.method.includes('Prototype') ? (
                            <ScanFace className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                          ) : (
                            <Fingerprint className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          )}
                          <span className="text-xs">{log.method}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        <span className="font-mono text-slate-900 dark:text-white font-semibold">
                          {log.timestamp}
                        </span>
                        <span className="text-[10px] text-slate-400 block">{log.eventType}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Column: Active Fleet Bento */}
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="University Fleet"
              subtitle="4 Solapur sample routes"
              icon={Radio}
              action={
                <NavLink to="/tracking">
                  <Button variant="ghost" size="sm">
                    Map View
                  </Button>
                </NavLink>
              }
            />
            <CardContent className="space-y-3">
              {buses.map((bus) => (
                <div
                  key={bus.id}
                  className="p-3.5 rounded-xl border border-slate-200/70 dark:border-white/[0.07] bg-slate-50/70 dark:bg-white/[0.03] hover:border-violet-400/40 dark:hover:bg-violet-500/[0.07] transition-all duration-200 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600/20 to-indigo-500/20 border border-violet-400/30 text-violet-700 dark:text-violet-300 flex items-center justify-center font-bold text-xs">
                        {bus.id}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                          {bus.routeNumber}
                        </h4>
                        <p className="text-[10px] text-slate-400 font-mono">{bus.vehicleNumber}</p>
                      </div>
                    </div>
                    <Badge variant={bus.status === 'In Transit' ? 'primary' : 'default'} size="sm" dot>
                      {bus.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-200/60 dark:border-white/[0.06] text-slate-600 dark:text-slate-300">
                    <div className="truncate">
                      <span className="text-slate-400">Next: </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{bus.nextStop}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400">ETA: </span>
                      <span className="font-mono font-semibold text-violet-600 dark:text-violet-300">
                        {bus.etaNextStop}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-violet-50/70 to-indigo-50/50 dark:from-violet-950/35 dark:to-obsidian-900/90 border-violet-200/70 dark:border-violet-500/25">
            <h4 className="text-xs font-bold uppercase tracking-wider text-violet-900 dark:text-violet-300 mb-1.5 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-violet-600 dark:text-violet-400" /> Prototype Context
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300/85 leading-relaxed">
              Offline frontend demonstration prototype for MIT Vishwaprayag University. GPS coordinates, biometric camera logs, and route telemetry are simulated demo data.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

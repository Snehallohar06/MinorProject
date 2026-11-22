import React, { useState, useEffect } from 'react';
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
  Sparkles,
  Loader2
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentRecords, setRecentRecords] = useState([]);
  const [fleetSnapshot, setFleetSnapshot] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = localStorage.getItem('visiontrack_token');
        const res = await fetch(`${API_BASE}/admin/dashboard`, {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch dashboard data (${res.status})`);
        }

        const json = await res.json();
        const data = json.data || json;

        setStats(data.stats || {});
        setRecentRecords(data.recentBoardingRecords || []);
        setFleetSnapshot(data.fleetSnapshot || []);
      } catch (err) {
        console.error('AdminDashboard fetch error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 animate-spin" />
          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-2">
          <p className="text-sm text-rose-600 dark:text-rose-400 font-semibold">Failed to load dashboard</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  const displayTotalStudents = stats?.totalStudents ?? 0;
  const displayActiveBusesCount = stats?.activeBusesCount ?? 0;
  const totalBuses = stats?.totalBuses ?? fleetSnapshot.length;
  const todayBoardingCount = stats?.todayBoardingCount ?? 0;

  return (
    <div className="space-y-6">
      {/* Hero Command Banner — Liquid Glass + Transport Emerald Accent */}
      <div className="liquid-glass relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-9 text-slate-900 dark:text-white">
        {/* Radiant emerald-teal transit arc glow on right */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 w-[440px] h-[440px] rounded-full opacity-45 blur-[70px]"
          style={{
            background:
              'radial-gradient(circle, rgba(16, 185, 129, 0.45) 0%, rgba(13, 148, 136, 0.25) 45%, transparent 72%)',
          }}
        />
        <div
          className="pointer-events-none absolute -right-16 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full border border-emerald-300/20 shadow-[inset_0_0_50px_rgba(16,185,129,0.2)] opacity-60 hidden md:block"
        />

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 text-xs font-semibold border border-emerald-300/60 dark:border-emerald-400/30 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_10px_#34d399] animate-pulse" />
            MIT Vishwaprayag University • Command Center
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-light tracking-[-0.025em] text-slate-900 dark:text-white leading-tight">
            All of your university transit{' '}
            <strong className="font-extrabold bg-gradient-to-r from-emerald-700 via-teal-600 to-emerald-600 dark:from-white dark:via-emerald-200 dark:to-teal-300 bg-clip-text text-transparent">
              in one place.
            </strong>
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/75 leading-relaxed max-w-xl">
            Real-time student monitoring, live OpenStreetMap GPS telemetry, and biometric doorway boarding management across all Solapur corridors.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <NavLink to="/tracking">
              <Button variant="primary" icon={MapPin}>
                Live GPS Map
              </Button>
            </NavLink>
            <NavLink to="/face-enrollment">
              <Button variant="primary" icon={ScanFace}>
                Face Biometrics Enrollment
              </Button>
            </NavLink>
            <NavLink to="/students">
              <Button variant="secondary" icon={Users}>
                Student Directory ({displayTotalStudents})
              </Button>
            </NavLink>
            <NavLink to="/buses">
              <Button variant="secondary" icon={Bus}>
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
          value={displayTotalStudents}
          changeLabel="Enrolled Students"
          icon={GraduationCap}
          iconColor="text-emerald-700 dark:text-emerald-300"
          iconBg="bg-emerald-50 dark:bg-emerald-500/15"
        />
        <StatCard
          title="University Buses"
          value={`${displayActiveBusesCount} / ${totalBuses}`}
          badge={<Badge variant="primary" size="sm" dot>Active Fleet</Badge>}
          changeLabel="Solapur Transit Routes"
          icon={Bus}
          iconColor="text-emerald-600 dark:text-emerald-400"
          iconBg="bg-emerald-50 dark:bg-emerald-500/15"
        />
        <StatCard
          title="Today's Boardings"
          value={todayBoardingCount}
          changeLabel="Biometric Verifications Today"
          icon={ScanFace}
          iconColor="text-teal-700 dark:text-teal-300"
          iconBg="bg-teal-50 dark:bg-teal-500/15"
        />
        <StatCard
          title="Schedule Adherence"
          value={stats?.scheduleAdherence || '98.1%'}
          changeLabel="Timetable Metric"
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
              subtitle="Live biometric doorway event feed"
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
                <thead className="bg-slate-50/80 dark:bg-white/[0.03] text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-100 dark:border-white/[0.06] text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 sm:px-6">Student</th>
                    <th className="py-3.5 px-4">Bus / Route</th>
                    <th className="py-3.5 px-4">Stop / Chowk</th>
                    <th className="py-3.5 px-4">Method</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05] text-slate-700 dark:text-slate-300">
                  {recentRecords.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-600 dark:text-slate-400 text-xs">
                        No recent boarding events found.
                      </td>
                    </tr>
                  ) : (
                    recentRecords.slice(0, 5).map((log) => (
                      <tr
                        key={log.id || log._id}
                        className="hover:bg-slate-50/80 dark:hover:bg-emerald-500/[0.06] transition-colors"
                      >
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="font-semibold text-slate-900 dark:text-white">{log.studentName}</div>
                          <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono font-medium">
                            {log.studentId}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-800 dark:text-slate-100">{log.busId}</span>
                          <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block">{log.routeNumber}</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{log.stopName}</td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1.5 font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/[0.08]">
                            {(log.method || '').includes('Face') || (log.method || '').includes('Prototype') ? (
                              <ScanFace className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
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
                          <span className="text-[10px] text-slate-600 dark:text-slate-400 font-medium block">{log.eventType}</span>
                        </td>
                      </tr>
                    ))
                  )}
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
              subtitle={`${fleetSnapshot.length} Solapur routes`}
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
              {fleetSnapshot.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-4">No fleet data available.</p>
              ) : (
                fleetSnapshot.map((bus) => (
                  <div
                    key={bus.id || bus._id}
                    className="p-3.5 rounded-xl border border-slate-200/70 dark:border-white/[0.07] bg-slate-50/70 dark:bg-white/[0.03] hover:border-emerald-400/40 dark:hover:bg-emerald-500/[0.07] transition-all duration-200 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600/20 to-teal-500/20 border border-emerald-400/30 text-emerald-800 dark:text-emerald-300 flex items-center justify-center font-bold text-xs">
                          {bus.id || bus._id}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                            {bus.routeNumber}
                          </h4>
                          <p className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">{bus.vehicleNumber}</p>
                        </div>
                      </div>
                      <Badge variant={bus.status === 'In Transit' ? 'primary' : 'default'} size="sm" dot>
                        {bus.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 border-t border-slate-200/60 dark:border-white/[0.06] text-slate-600 dark:text-slate-300">
                      <div className="truncate">
                        <span className="text-slate-600 dark:text-slate-400">Next: </span>
                        <span className="font-semibold text-slate-800 dark:text-slate-100">{bus.nextStop}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-600 dark:text-slate-400">ETA: </span>
                        <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                          {bus.etaNextStop}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-emerald-50/70 to-teal-50/50 dark:from-emerald-950/25 dark:to-obsidian-900/90 border-emerald-200/70 dark:border-emerald-500/25">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-1.5 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Prototype Context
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

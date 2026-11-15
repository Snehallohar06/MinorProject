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
  FileSpreadsheet
} from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { MOCK_STATS, MOCK_BUSES, MOCK_RECENT_LOGS } from '../../data/mockData';

export function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* Banner / Welcome */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B132B] via-slate-900 to-blue-950 p-6 sm:p-8 text-white shadow-lg border border-slate-800">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-500/30">
            <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            Active Fleet Telemetry & AI Verification
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Central Safety & Transit Operations
          </h2>
          <p className="text-sm sm:text-base text-slate-300">
            Real-time biometric boarding verification, continuous GPS tracking, and safety monitoring across all school transit routes.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <NavLink to="/tracking">
              <Button variant="primary" icon={MapPin}>
                Open Live GPS Map
              </Button>
            </NavLink>
            <NavLink to="/attendance">
              <Button variant="secondary" icon={ScanFace}>
                Launch Face Recognition Demo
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
          title="Students Monitored"
          value={MOCK_STATS.totalStudents}
          change="+3.4%"
          trend="up"
          changeLabel="enrolled transit"
          icon={Users}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />
        <StatCard
          title="Active Buses In Transit"
          value={MOCK_STATS.activeBuses}
          badge={<Badge variant="success">All Connected</Badge>}
          changeLabel="18 of 18 on schedule"
          icon={Bus}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
        />
        <StatCard
          title="Face ID AI Accuracy"
          value={MOCK_STATS.faceRecognitionAccuracy}
          change="99.4%"
          trend="up"
          changeLabel="2.1% fingerprint fallback"
          icon={ScanFace}
          iconColor="text-indigo-600"
          iconBg="bg-indigo-50"
        />
        <StatCard
          title="On-Time Fleet Index"
          value={MOCK_STATS.onTimePerformance}
          change="+0.8%"
          trend="up"
          changeLabel="vs target (95%)"
          icon={Clock}
          iconColor="text-amber-600"
          iconBg="bg-amber-50"
        />
      </div>

      {/* Two Column Layout: Live Fleet Status & Recent Biometric Boardings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Recent Biometric Boarding Logs */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader
              title="Recent Boarding & Departure Events"
              subtitle="Real-time log stream from on-bus edge cameras and fingerprint scanners"
              action={
                <NavLink to="/attendance">
                  <Button variant="ghost" size="sm" icon={ArrowRight} iconPosition="right">
                    View Camera Feed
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
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4 sm:px-6 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {MOCK_RECENT_LOGS.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 sm:px-6">
                        <div className="font-semibold text-slate-900">{log.student}</div>
                        <div className="text-[11px] text-slate-400">{log.studentId}</div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">{log.bus}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          {log.method.includes('Face') ? (
                            <ScanFace className="w-3.5 h-3.5 text-blue-600" />
                          ) : (
                            <Fingerprint className="w-3.5 h-3.5 text-amber-600" />
                          )}
                          <span className="text-xs">{log.method}</span>
                          <span className="text-[10px] text-slate-400">({log.confidence})</span>
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 font-mono text-xs">{log.time}</td>
                      <td className="py-3 px-4 sm:px-6 text-right">
                        <Badge variant="success">Verified</Badge>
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
              title="Active Fleet Snapshot"
              subtitle="Current positions & telemetry"
              action={
                <NavLink to="/tracking">
                  <Button variant="ghost" size="sm">
                    Map View
                  </Button>
                </NavLink>
              }
            />
            <CardContent className="space-y-4">
              {MOCK_BUSES.map((bus) => (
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
                        <p className="text-[11px] text-slate-500">{bus.driverName}</p>
                      </div>
                    </div>
                    <Badge variant={bus.status === 'In Transit' ? 'primary' : 'default'}>
                      {bus.status}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-200/60 text-slate-600">
                    <div>
                      <span className="text-slate-400">Next: </span>
                      <span className="font-semibold">{bus.nextStop}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400">Speed: </span>
                      <span className="font-mono font-semibold">{bus.speed} km/h</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Shortcuts */}
          <Card className="p-4 bg-gradient-to-br from-blue-50/70 to-slate-50 border-blue-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-blue-900 mb-2">
              Minor Project Modules
            </h4>
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                <span>Face Recognition AI with confidence metrics</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                <span>Live OpenStreetMap GPS Tracking</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                <span>Separate Staff, Parent & Student Dashboards</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
                <span>Automated Boarding/Departure Logs & Reports</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

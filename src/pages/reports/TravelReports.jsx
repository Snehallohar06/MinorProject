import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Download, Calendar, Filter, TrendingUp, CheckCircle, Clock, GraduationCap } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';

const MONTHLY_ATTENDANCE_DATA = [
  { week: 'Week 1', boarded: 580, target: 600, punctuality: 98 },
  { week: 'Week 2', boarded: 592, target: 600, punctuality: 97 },
  { week: 'Week 3', boarded: 588, target: 600, punctuality: 99 },
  { week: 'Week 4', boarded: 604, target: 600, punctuality: 98 },
];

const PROGRAM_DISTRIBUTION = [
  { name: 'Engineering & Technology (B.Tech)', students: 780, color: '#2563eb' },
  { name: 'Computer Applications (BCA / MCA)', students: 310, color: '#4f46e5' },
  { name: 'Management (BBA / MBA)', students: 190, color: '#0891b2' },
  { name: 'School of Design (B.Des / M.Des)', students: 110, color: '#d97706' },
  { name: 'School of Pharmacy (B.Pharm / D.Pharm / M.Pharm)', students: 90, color: '#059669' },
];

export function TravelReports() {
  const { students, buses } = useTransport();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
              MIT Vishwaprayag University • Transport Analytics
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Monthly Transit & Student Attendance Audit
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Audit-ready reports on university bus utilization, biometric AI verification rate, and on-time campus arrival index.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={Calendar}>
            Semester I • Nov 2026
          </Button>
          <Button variant="primary" size="sm" icon={Download}>
            Export Audit Report
          </Button>
        </div>
      </div>

      {/* Summary KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Monthly Boarding Compliance</p>
          <h3 className="text-3xl font-extrabold text-slate-900 mt-2">98.6%</h3>
          <p className="text-xs text-emerald-600 font-medium mt-1">↑ 1.4% vs previous semester</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Total Recorded Trips</p>
          <h3 className="text-3xl font-extrabold text-blue-600 mt-2">2,364</h3>
          <p className="text-xs text-slate-500 mt-1">Across 4 university routes</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Biometric AI First-Pass Rate</p>
          <h3 className="text-3xl font-extrabold text-indigo-600 mt-2">99.2%</h3>
          <p className="text-xs text-slate-500 mt-1">Doorway camera verification</p>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Weekly Boarding Volume vs Planned Capacity"
              subtitle="Aggregated student boardings across Routes 01 to 04"
            />
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MONTHLY_ATTENDANCE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderRadius: '0.75rem',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="boarded" fill="#2563eb" radius={[6, 6, 0, 0]} name="Students Boarded" />
                    <Bar dataKey="target" fill="#e2e8f0" radius={[6, 6, 0, 0]} name="Route Capacity" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="p-5 h-full flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Transport by Academic Faculty</h4>
              <p className="text-xs text-slate-500 mt-0.5">Enrollment distribution across departments</p>

              <div className="mt-5 space-y-3">
                {PROGRAM_DISTRIBUTION.map((item) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">{item.name}</span>
                      <span className="font-bold text-slate-900">{item.students}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          backgroundColor: item.color,
                          width: `${(item.students / 1480) * 100}%`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-500 mt-6">
              Total transit users: <strong className="text-slate-800">1,480 enrolled</strong> across 4 university corridors.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

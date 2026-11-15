import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line
} from 'recharts';
import { Download, Calendar, Filter, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

const MONTHLY_ATTENDANCE_DATA = [
  { week: 'Week 1', boarded: 480, target: 500, punctuality: 98 },
  { week: 'Week 2', boarded: 492, target: 500, punctuality: 97 },
  { week: 'Week 3', boarded: 485, target: 500, punctuality: 99 },
  { week: 'Week 4', boarded: 502, target: 500, punctuality: 96 },
];

export function TravelReports() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Monthly Transit & Attendance Analytics
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Audit-ready reports on student transport utilization, biometric verification rate, and punctuality.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={Calendar}>
            November 2026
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
          <h3 className="text-3xl font-extrabold text-slate-900 mt-2">98.4%</h3>
          <p className="text-xs text-emerald-600 font-medium mt-1">↑ 1.2% vs previous month</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Total Recorded Trips</p>
          <h3 className="text-3xl font-extrabold text-blue-600 mt-2">1,959</h3>
          <p className="text-xs text-slate-500 mt-1">Across 18 bus routes</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Biometric AI First-Pass Rate</p>
          <h3 className="text-3xl font-extrabold text-indigo-600 mt-2">97.9%</h3>
          <p className="text-xs text-slate-500 mt-1">Face Recognition at doorway</p>
        </Card>
      </div>

      {/* Chart */}
      <Card>
        <CardHeader
          title="Weekly Boarding Volume & Fleet Punctuality"
          subtitle="Comparison of expected vs recorded boardings per week"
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
                <Bar dataKey="target" fill="#e2e8f0" radius={[6, 6, 0, 0]} name="Expected Capacity" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

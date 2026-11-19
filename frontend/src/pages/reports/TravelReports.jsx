import React, { useState } from 'react';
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
import {
  Download,
  Calendar,
  Filter,
  TrendingUp,
  CheckCircle,
  Clock,
  GraduationCap,
  Printer,
  Bus,
  ScanFace,
  Fingerprint,
  Info,
  CheckCircle2,
  Search,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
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
  { name: 'School of Computing (B.Tech, BCA, MCA)', students: 1090, color: '#2563eb' },
  { name: 'School of Business (BBA, MBA)', students: 190, color: '#4f46e5' },
  { name: 'School of Design (B.Des, M.Des)', students: 110, color: '#d97706' },
  { name: 'School of Pharmacy (B.Pharm, D.Pharm)', students: 90, color: '#059669' },
];

const ROUTE_DISTRIBUTION = [
  { route: 'Route 01 (Vimantal Gate)', students: 48, percentage: '32%', bus: 'BUS-01' },
  { route: 'Route 02 (Kegaon / Old Pune Naka)', students: 38, percentage: '26%', bus: 'BUS-02' },
  { route: 'Route 03 (Old IMS / Jule Solapur)', students: 34, percentage: '23%', bus: 'BUS-03' },
  { route: 'Route 04 (Soregaon / Shelgi)', students: 28, percentage: '19%', bus: 'BUS-04' }
];

export function TravelReports() {
  const { students, buses, boardingRecords } = useTransport();

  // Filters state
  const [dateFilter, setDateFilter] = useState('ALL');
  const [busFilter, setBusFilter] = useState('ALL');
  const [eventTypeFilter, setEventTypeFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [exportNotice, setExportNotice] = useState(null);

  // Filter records based on controls
  const filteredRecords = boardingRecords.filter((rec) => {
    const matchesSearch =
      rec.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.stopName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.course?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesBus = busFilter === 'ALL' || rec.busId === busFilter;
    const matchesType = eventTypeFilter === 'ALL' || rec.eventType === eventTypeFilter;
    const matchesMethod = methodFilter === 'ALL' || rec.method === methodFilter;

    let matchesDate = true;
    if (dateFilter === 'TODAY') {
      matchesDate = rec.date === '2026-11-15';
    } else if (dateFilter === 'HISTORICAL') {
      matchesDate = rec.date !== '2026-11-15';
    }

    return matchesSearch && matchesBus && matchesType && matchesMethod && matchesDate;
  });

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (filteredRecords.length === 0) {
      alert('No records available for export with current filter selection.');
      return;
    }

    const headers = ['Record ID', 'Student Name', 'Student ID', 'Course', 'Bus ID', 'Route', 'Stop Name', 'Event Type', 'Method', 'Confidence', 'Date', 'Time'];
    const rows = filteredRecords.map(r => [
      `"${r.id}"`,
      `"${r.studentName}"`,
      `"${r.studentId}"`,
      `"${r.course || 'Undergraduate'}"`,
      `"${r.busId}"`,
      `"${r.routeNumber}"`,
      `"${r.stopName}"`,
      `"${r.eventType}"`,
      `"${r.method}"`,
      `"${r.confidence || '99.4%'}"`,
      `"${r.date}"`,
      `"${r.timestamp}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `VisionTrack_Monthly_Transit_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice(`Exported ${filteredRecords.length} records matching current filter selection.`);
    setTimeout(() => setExportNotice(null), 4000);
  };

  return (
    <div className="space-y-6 print:p-0 print:space-y-4">
      {/* Header (hidden in print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              MIT Vishwaprayag University • Transport Analytics
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            Monthly Transit &amp; Student Attendance Audit
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Comprehensive audit reports on university bus utilization, biometric AI verification rate, and route travel history (Sample Data).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" size="sm" icon={Printer} onClick={handlePrint}>
            Print Report
          </Button>
          <Button variant="primary" size="sm" icon={Download} onClick={handleExportCSV}>
            Export Filtered CSV ({filteredRecords.length})
          </Button>
        </div>
      </div>

      {/* Printable Report Header */}
      <div className="hidden print:block p-4 border-b-2 border-slate-900 text-center space-y-1">
        <h1 className="text-xl font-black uppercase text-slate-900">MIT Vishwaprayag University, Solapur</h1>
        <h2 className="text-sm font-bold text-slate-700">Official Monthly Student Transit & Biometric Audit Report</h2>
        <p className="text-xs text-slate-500">Generated on {new Date().toLocaleDateString()} • Prototype Audit Session</p>
      </div>

      {/* Export Success Banner */}
      {exportNotice && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs sm:text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        </div>
      )}

      {/* Summary KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase text-slate-400">Monthly Boarding Compliance</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">98.6%</h3>
          <p className="text-xs text-slate-500 mt-1 font-medium">Sample Evaluation Metric</p>
        </Card>
        <Card className="p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase text-slate-400">Total Recorded Trips</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-2">2,364</h3>
          <p className="text-xs text-slate-500 mt-1">Simulated trips across 4 routes</p>
        </Card>
        <Card className="p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase text-slate-400">Biometric Match Benchmark</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400 mt-2">99.4%</h3>
          <p className="text-xs text-slate-500 mt-1">Doorway prototype scanner benchmark</p>
        </Card>
        <Card className="p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase text-slate-400">On-Time Arrival Performance</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-2">97.8%</h3>
          <p className="text-xs text-slate-500 mt-1">Campus terminal punctuality (Demo)</p>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <Card>
            <CardHeader
              title="Weekly Boarding Volume vs Planned Capacity (Demo Model)"
              subtitle="Aggregated student boardings across Routes 01 to 04"
            />
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MONTHLY_ATTENDANCE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="violetBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a78bfa" />
                        <stop offset="100%" stopColor="#6d28d9" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(167, 139, 250, 0.14)" vertical={false} />
                    <XAxis dataKey="week" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: 'rgba(139, 92, 246, 0.08)' }}
                      contentStyle={{
                        backgroundColor: 'rgba(13, 11, 31, 0.94)',
                        borderRadius: '0.85rem',
                        border: '1px solid rgba(167, 139, 250, 0.3)',
                        color: '#f8fafc',
                        fontSize: '12px',
                        boxShadow: '0 14px 32px rgba(0, 0, 0, 0.65)'
                      }}
                    />
                    <Bar dataKey="boarded" fill="url(#violetBarGrad)" radius={[8, 8, 0, 0]} name="Students Boarded (Demo)" />
                    <Bar dataKey="target" fill="rgba(167, 139, 250, 0.22)" radius={[8, 8, 0, 0]} name="Route Capacity" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4">
          <Card className="p-5 h-full flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">Transport by University School</h4>
              <p className="text-xs text-slate-500 mt-0.5">Enrollment distribution across 4 schools</p>

              <div className="mt-5 space-y-3">
                {PROGRAM_DISTRIBUTION.map((item) => (
                  <div key={item.name} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700 truncate max-w-[200px]">{item.name}</span>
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
              Total transit users: <strong className="text-slate-800">1,480 enrolled (Sample)</strong> across 4 university corridors.
            </div>
          </Card>
        </div>
      </div>

      {/* Route-Wise Distribution Table */}
      <Card>
        <CardHeader
          title="Route-Wise Fleet Capacity & Distribution"
          subtitle="Operating corridors between Solapur municipal hubs and MIT Vishwaprayag University Campus"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Transit Corridor</th>
                <th className="py-3 px-4">Assigned Vehicle</th>
                <th className="py-3 px-4">Enrolled Passengers</th>
                <th className="py-3 px-4">Corridor Share</th>
                <th className="py-3 px-4 sm:px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {ROUTE_DISTRIBUTION.map((rd, i) => (
                <tr key={i} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4 sm:px-6 font-bold text-slate-900">{rd.route}</td>
                  <td className="py-3 px-4 font-mono font-medium">{rd.bus}</td>
                  <td className="py-3 px-4 font-semibold">{rd.students} Students (Sample)</td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{rd.percentage}</span>
                  </td>
                  <td className="py-3 px-4 sm:px-6 text-right">
                    <Badge variant="primary">Active Transit</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Interactive Travel History Log with Multi-Filtering & Export */}
      <Card className="overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Audit Log & Student Travel History
              </h3>
              <p className="text-xs text-slate-500">
                Filter and audit real-time biometric boarding and campus drop-off events
              </p>
            </div>
            <span className="text-xs bg-slate-100 text-slate-700 font-semibold px-2.5 py-1 rounded-full self-start sm:self-auto">
              Showing {filteredRecords.length} of {boardingRecords.length} events
            </span>
          </div>

          {/* Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by student, ID, or stop..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700"
              >
                <option value="ALL">All Recorded Dates</option>
                <option value="TODAY">Today (2026-11-15)</option>
                <option value="HISTORICAL">Historical Trips (Aug-Sep 2026)</option>
              </select>
            </div>

            <div>
              <select
                value={busFilter}
                onChange={(e) => setBusFilter(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700"
              >
                <option value="ALL">All University Buses</option>
                {buses.map(b => (
                  <option key={b.id} value={b.id}>{b.id} ({b.routeNumber})</option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={eventTypeFilter}
                onChange={(e) => setEventTypeFilter(e.target.value)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700"
              >
                <option value="ALL">All Event Types</option>
                <option value="Boarding">Boarding Events</option>
                <option value="Departure">Campus Drop-Offs</option>
              </select>
            </div>
          </div>
        </div>

        {/* Filtered Records Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Record ID</th>
                <th className="py-3 px-4">Student Details</th>
                <th className="py-3 px-4">Bus & Corridor</th>
                <th className="py-3 px-4">Stop Location</th>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Method & Confidence</th>
                <th className="py-3 px-4 sm:px-6 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-600 dark:text-slate-400">
                    No travel records match the selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4 sm:px-6 font-mono text-xs text-slate-600 dark:text-slate-400">
                      {r.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{r.studentName}</div>
                      <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">{r.studentId}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{r.busId}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 font-medium">{r.routeNumber}</div>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                      {r.stopName}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={r.eventType === 'Boarding' ? 'success' : 'info'}>
                        {r.eventType === 'Boarding' ? (
                          <ArrowUpRight className="w-3 h-3 text-emerald-600 mr-1 inline" />
                        ) : (
                          <ArrowDownLeft className="w-3 h-3 text-teal-600 mr-1 inline" />
                        )}
                        {r.eventType}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
                        {r.method?.includes('Face') ? (
                          <ScanFace className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <Fingerprint className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        )}
                        <span>{r.method}</span>
                      </div>
                      <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">
                        Confidence: {r.confidence || '99.4%'}
                      </span>
                    </td>
                    <td className="py-3 px-4 sm:px-6 text-right">
                      <div className="font-mono font-bold text-slate-900 dark:text-white text-xs">{r.timestamp}</div>
                      <div className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">{r.date}</div>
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

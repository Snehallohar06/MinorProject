import React, { useState } from 'react';
import {
  ScanFace,
  Fingerprint,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Bus,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  UserCheck,
  ShieldCheck,
  Radio,
  FileSpreadsheet
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';
import { useAuth } from '../../context/AuthContext';

export function BoardingRecords() {
  const { students, buses, boardingRecords, recordBoarding, recordDeparture } = useTransport();
  const { currentRoleId, currentUser } = useAuth();

  const isStudent = currentRoleId === 'student';
  const isStaff = currentRoleId === 'staff';

  const displayRecords = boardingRecords;

  // Manual / Scanner event simulator form state
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [selectedBusId, setSelectedBusId] = useState(isStaff ? 'BUS-01' : buses[0]?.id || 'BUS-01');
  const [selectedStop, setSelectedStop] = useState(buses[0]?.stops[0]?.name || '');
  const [eventType, setEventType] = useState('Boarding'); // 'Boarding' | 'Departure'
  const [method, setMethod] = useState('Face Recognition AI');

  // Filter & Search state for logs table
  const [searchTerm, setSearchTerm] = useState('');
  const [busFilter, setBusFilter] = useState(isStaff ? 'BUS-01' : 'ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');

  // Feedback banner state
  const [feedback, setFeedback] = useState(null);

  const activeBus = buses.find(b => b.id === selectedBusId) || buses[0];

  const handleBusSelection = (busId) => {
    setSelectedBusId(busId);
    const bus = buses.find(b => b.id === busId);
    setSelectedStop(bus?.stops[0]?.name || '');
  };

  const handleRecordSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStudentId) {
      setFeedback({ type: 'error', message: 'Please select a university student.' });
      return;
    }

    try {
      if (eventType === 'Boarding') {
        const payload = {
          studentId: selectedStudentId,
          busId: selectedBusId,
          stopName: selectedStop,
          method,
          confidence: method.includes('Face') ? '99.4%' : '99.8%'
        };

        const res = await recordBoarding(payload);
        if (res.success) {
          setFeedback({ type: 'success', message: res.message });
        } else {
          setFeedback({ type: 'error', message: res.message });
        }
      } else {
        const payload = {
          studentId: selectedStudentId,
          busId: selectedBusId,
          stopName: selectedStop || 'MIT-VPU Campus',
          method
        };

        const res = await recordDeparture(payload);
        if (res.success) {
          setFeedback({ type: 'success', message: res.message });
        } else {
          setFeedback({ type: 'error', message: res.message });
        }
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Operation failed.' });
    }
  };

  // Filter records
  const filteredRecords = displayRecords.filter(record => {
    // If student role, restrict strictly to own records
    if (isStudent && record.studentId !== 'MITVPU-2024-CSE-042') {
      return false;
    }

    // If staff role, restrict strictly to assigned bus BUS-01
    if (isStaff && record.busId !== 'BUS-01') {
      return false;
    }

    const matchesSearch =
      record.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.stopName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesBus = busFilter === 'ALL' || record.busId === busFilter;
    const matchesType = typeFilter === 'ALL' || record.eventType === typeFilter;
    const matchesMethod = methodFilter === 'ALL' || record.method === methodFilter;

    return matchesSearch && matchesBus && matchesType && matchesMethod;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              {isStudent ? 'Student Transit Portal' : isStaff ? 'Transport Staff Console' : 'MIT-VPU Biometric Simulation Audit'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            {isStudent ? 'My Boarding & Departure Event History' : 'Boarding & Departure Records Management'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {isStudent
              ? 'Personal biometric transit timestamps and drop-off verification records for Aryan Kulkarni.'
              : 'Simulated biometric boarding stamps, student drop-off verification, and duplicate-trip prevention (Prototype Mode).'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800">
            <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-600 dark:text-emerald-400" />
            Duplicate Prevention (Demo State)
          </span>
        </div>
      </div>

      {/* Simulator / Manual Recording Terminal (Restricted to Admin and Staff) */}
      {!isStudent && (
        <Card className="border-emerald-200/80 dark:border-slate-800 bg-gradient-to-r from-emerald-50/40 via-white to-teal-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30">
          <CardHeader
            title="Terminal Event Simulator: Record Boarding / Departure"
            subtitle="Simulate student biometric verification at bus entry door or campus drop-off terminal (Demonstration Only)"
          />
        <CardContent>
          {/* Feedback message banner */}
          {feedback && (
            <div
              className={`mb-4 p-3.5 rounded-xl text-xs sm:text-sm flex items-center justify-between border ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              <div className="flex items-center gap-2">
                {feedback.type === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
              <button onClick={() => setFeedback(null)} className="font-bold text-xs underline ml-2">
                Dismiss
              </button>
            </div>
          )}

          <form onSubmit={handleRecordSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            {/* Student Picker */}
            <div className="lg:col-span-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">University Student</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.id.split('-').pop()})
                  </option>
                ))}
              </select>
            </div>

            {/* Bus Picker */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">University Bus</label>
              <select
                value={selectedBusId}
                onChange={(e) => handleBusSelection(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                {buses.map(b => (
                  <option key={b.id} value={b.id}>{b.id} – {b.routeNumber}</option>
                ))}
              </select>
            </div>

            {/* Stop Picker */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Current Transit Stop</label>
              <select
                value={selectedStop}
                onChange={(e) => setSelectedStop(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm"
              >
                {activeBus.stops?.map(st => (
                  <option key={st.id} value={st.name}>{st.name} ({st.scheduledTime})</option>
                ))}
              </select>
            </div>

            {/* Action & Method */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Action</label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                >
                  <option value="Boarding">Boarding</option>
                  <option value="Departure">Drop-off / Depart</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full px-2 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                >
                  <option value="Face Recognition AI">Face AI</option>
                  <option value="Fallback Fingerprint">Fingerprint</option>
                  <option value="Manual Verification">Manual Pass</option>
                </select>
              </div>
            </div>

            {/* Action Button */}
            <div>
              <Button
                type="submit"
                variant={eventType === 'Boarding' ? 'primary' : 'secondary'}
                className="w-full"
                icon={eventType === 'Boarding' ? ArrowUpRight : ArrowDownLeft}
              >
                Record {eventType}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      )}

      {/* Filter and Search */}
      <Card className="p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              placeholder={isStudent ? "Search your stops or events..." : "Search by student, ID, stop..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div>
            {isStudent ? (
              <div className="py-2.5 px-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium flex items-center justify-between">
                <span>Bus: BUS-01 (Assigned)</span>
                <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold px-1.5 py-0.5 rounded">Personal</span>
              </div>
            ) : isStaff ? (
              <div className="py-2.5 px-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium flex items-center justify-between">
                <span>Fleet: BUS-01</span>
                <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold px-1.5 py-0.5 rounded">Staff Assigned</span>
              </div>
            ) : (
              <select
                value={busFilter}
                onChange={(e) => setBusFilter(e.target.value)}
                className="w-full py-2.5 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                <option value="ALL">All University Buses</option>
                {buses.map(b => (
                  <option key={b.id} value={b.id}>{b.id} ({b.routeNumber})</option>
                ))}
              </select>
            )}
          </div>

          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full py-2.5 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="ALL">All Event Types</option>
              <option value="Boarding">Boarding Only</option>
              <option value="Departure">Departure / Drop-off</option>
            </select>
          </div>

          <div>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="w-full py-2.5 px-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="ALL">All Verification Methods</option>
              <option value="Face Recognition AI">Face Recognition AI</option>
              <option value="Fallback Fingerprint">Fallback Fingerprint</option>
              <option value="Manual Verification">Manual Verification</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Records History Table */}
      <Card className="overflow-hidden">
        <CardHeader
          title={isStudent ? 'My Transit Activity Log' : 'Boarding & Departure Event Stream'}
          subtitle={
            isStudent
              ? `Displaying personal transit logs for Aryan Kulkarni (${filteredRecords.length} records)`
              : `Displaying ${filteredRecords.length} sample events for active demo session`
          }
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-700 text-xs uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Record ID</th>
                <th className="py-3 px-4">University Student</th>
                <th className="py-3 px-4">Bus &amp; Route</th>
                <th className="py-3 px-4">Stop Location</th>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Method &amp; Confidence</th>
                <th className="py-3 px-4 sm:px-6 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-600 dark:text-slate-400">
                    No boarding or departure records match your search criteria.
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
                      <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold">{r.studentId}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">{r.course}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{r.busId}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">{r.routeNumber}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{r.stopName}</div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={r.eventType === 'Boarding' ? 'success' : 'info'}
                        className="font-medium"
                      >
                        {r.eventType === 'Boarding' ? (
                          <ArrowUpRight className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <ArrowDownLeft className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                        )}
                        {r.eventType}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                        {r.method.includes('Face') ? (
                          <ScanFace className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Fingerprint className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        )}
                        <span>{r.method}</span>
                      </div>
                      {r.confidence && (
                        <div className="text-[10px] font-mono text-slate-600 dark:text-slate-400">Confidence: {r.confidence} (Sample)</div>
                      )}
                    </td>
                    <td className="py-3 px-4 sm:px-6 text-right">
                      <div className="font-mono font-semibold text-slate-900 dark:text-white text-xs">{r.timestamp}</div>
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

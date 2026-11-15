import React, { useState } from 'react';
import { Bus, Download, Search, CheckCircle, Clock, AlertTriangle, Users } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { MOCK_BUSES } from '../../data/mockData';

const MOCK_MANIFEST = [
  { id: 'VT-2026-081', name: 'Leo Jenkins', grade: '8-B', stop: 'Oakwood Heights Blvd', status: 'Boarded', time: '07:42 AM', seat: '12A' },
  { id: 'VT-2026-042', name: 'Aria Sharma', grade: '9-A', stop: 'Oakwood Heights Blvd', status: 'Boarded', time: '07:41 AM', seat: '14B' },
  { id: 'VT-2026-103', name: 'Maya Thorne', grade: '8-B', stop: 'Pinecrest Crossway', status: 'Boarded', time: '07:45 AM', seat: '08C' },
  { id: 'VT-2026-115', name: 'Ethan Walker', grade: '7-C', stop: 'Pinecrest Crossway', status: 'Pending', time: '—', seat: '16A' },
  { id: 'VT-2026-094', name: 'Zoe Martinez', grade: '10-A', stop: 'Green Valley Arch', status: 'Pending', time: '—', seat: '04A' },
  { id: 'VT-2026-063', name: 'Noah Bennett', grade: '8-A', stop: 'Green Valley Arch', status: 'Absent', time: 'Notified', seat: '05B' },
];

export function BusManifest() {
  const [selectedBus, setSelectedBus] = useState(MOCK_BUSES[0]);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStudents = MOCK_MANIFEST.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.stop.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Bus-Wise Student Manifest & Sheet
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Assigned student roster, designated stops, and morning/afternoon boarding check sheets.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={Download}>
            Export CSV / PDF
          </Button>
        </div>
      </div>

      {/* Bus Selectors */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {MOCK_BUSES.map((b) => (
          <button
            key={b.id}
            onClick={() => setSelectedBus(b)}
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold shrink-0 transition-all ${
              b.id === selectedBus.id
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {b.id} • {b.routeNumber}
          </button>
        ))}
      </div>

      {/* Search and Table */}
      <Card>
        <CardHeader
          title={`Manifest: ${selectedBus.routeNumber} (${selectedBus.id})`}
          subtitle={`Driver: ${selectedBus.driverName} • Vehicle: ${selectedBus.vehicleNumber} • Capacity: ${selectedBus.capacity} seats`}
          action={
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Filter manifest..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          }
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Student</th>
                <th className="py-3 px-4">Class</th>
                <th className="py-3 px-4">Seat</th>
                <th className="py-3 px-4">Designated Stop</th>
                <th className="py-3 px-4">Boarding Stamp</th>
                <th className="py-3 px-4 sm:px-6 text-right">Transit Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4 sm:px-6">
                    <p className="font-semibold text-slate-900">{student.name}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{student.id}</p>
                  </td>
                  <td className="py-3 px-4 font-medium">{student.grade}</td>
                  <td className="py-3 px-4 font-mono font-semibold text-slate-800">{student.seat}</td>
                  <td className="py-3 px-4">{student.stop}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{student.time}</td>
                  <td className="py-3 px-4 sm:px-6 text-right">
                    <Badge
                      variant={
                        student.status === 'Boarded'
                          ? 'success'
                          : student.status === 'Pending'
                          ? 'warning'
                          : 'danger'
                      }
                    >
                      {student.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

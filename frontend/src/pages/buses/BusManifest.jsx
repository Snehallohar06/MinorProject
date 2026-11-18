import React, { useState } from 'react';
import {
  Bus,
  Download,
  Search,
  Printer,
  CheckCircle,
  Clock,
  AlertTriangle,
  Users,
  Calendar,
  FileSpreadsheet,
  Info
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';
import { useAuth } from '../../context/AuthContext';
import { UNIVERSITY_INFO } from '../../data/mockData';

export function BusManifest() {
  const { buses, students, boardingRecords } = useTransport();
  const { currentRoleId } = useAuth();

  const isStaff = currentRoleId === 'staff';
  const availableBuses = isStaff ? buses.filter(b => b.id === 'BUS-01') : buses;

  const [selectedBusId, setSelectedBusId] = useState(isStaff ? 'BUS-01' : buses[0]?.id || 'BUS-01');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const selectedBus = availableBuses.find(b => b.id === selectedBusId) || availableBuses[0] || buses[0];

  // Assigned students for selected bus
  const busStudents = students.filter(s => s.assignedBus === selectedBus.id);

  // Filter students based on search and boarding status
  const filteredStudents = busStudents.filter(student => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.pickupStop.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || student.currentTripStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:p-0 print:space-y-4">
      {/* Page Header (hidden in print mode) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
              MIT Vishwaprayag University Transport Office
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
            Bus-Wise Student Manifest & Passenger Check Sheet
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Passenger roll for drivers and transit coordinators with simulated morning boarding and campus departure stamps (Demo Mode).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={Printer} onClick={handlePrint}>
            Print Manifest Sheet
          </Button>
        </div>
      </div>

      {/* Printable University Header */}
      <div className="hidden print:block p-4 border-b-2 border-slate-900 text-center space-y-1">
        <h1 className="text-xl font-black uppercase text-slate-900">MIT Vishwaprayag University, Solapur</h1>
        <h2 className="text-sm font-bold text-slate-700">Daily Bus Passenger Manifest & Attendance Roll (Prototype Simulation)</h2>
        <p className="text-xs text-slate-500">Generated on {new Date().toLocaleDateString()} | Active Academic Transport</p>
      </div>

      {/* Bus Selectors (hidden in print) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 print:hidden">
        {availableBuses.map((b) => (
          <button
            key={b.id}
            onClick={() => setSelectedBusId(b.id)}
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold shrink-0 transition-all ${
              b.id === selectedBus.id
                ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-2">
              <span>{b.id}</span>
              <span className="font-normal opacity-90">({b.routeNumber})</span>
            </div>
          </button>
        ))}
      </div>

      {/* Bus Metadata Card */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4 text-xs">
        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-bold">Bus / Route</span>
          <span className="font-extrabold text-slate-900 text-sm">{selectedBus.id} ({selectedBus.routeNumber})</span>
          <span className="text-[11px] text-slate-500 block truncate">{selectedBus.routeName}</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-bold">Vehicle Reg #</span>
          <span className="font-mono font-bold text-slate-900 text-sm">{selectedBus.vehicleNumber} (Sample)</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-bold">Primary Driver</span>
          <span className="font-semibold text-slate-900">{selectedBus.driverName}</span>
          <span className="text-[11px] text-blue-600 font-mono block">{selectedBus.driverPhone} (Sample)</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-bold">Bus Attendant</span>
          <span className="font-semibold text-slate-900">{selectedBus.attendantName}</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Capacity</span>
          <span className="font-semibold text-slate-900">{selectedBus.capacity} Seats</span>
          <span className="text-[11px] text-slate-500 block">{busStudents.length} Assigned (Sample)</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[10px] uppercase font-bold">Trip Status</span>
          <Badge variant={selectedBus.status === 'In Transit' ? 'primary' : 'default'} size="sm">
            {selectedBus.status}
          </Badge>
        </div>
      </div>

      {/* Search & Filter Bar (hidden in print) */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search manifest by student or stop..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-200"
          >
            <option value="ALL">All Passenger Statuses</option>
            <option value="Boarded">Boarded Passengers</option>
            <option value="Departed">Departed / Dropped</option>
            <option value="Pending">Pending Pickup</option>
          </select>
        </div>
      </div>

      {/* Manifest Table */}
      <Card className="overflow-hidden print:border-slate-300 print:shadow-none">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider print:bg-slate-100">
              <tr>
                <th className="py-3 px-4 sm:px-6 w-12">#</th>
                <th className="py-3 px-4">University Student Details</th>
                <th className="py-3 px-4">Course & Department</th>
                <th className="py-3 px-4">Designated Pickup Stop</th>
                <th className="py-3 px-4">Scheduled Time</th>
                <th className="py-3 px-4">Boarding Stamp</th>
                <th className="py-3 px-4">Campus Departure</th>
                <th className="py-3 px-4 sm:px-6 text-right">Current Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-400 dark:text-slate-500">
                    No students currently allocated to {selectedBus.id} match the filter.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st, idx) => (
                  <tr key={st.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3 px-4 sm:px-6 font-mono text-slate-400 dark:text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white">{st.name}</div>
                      <div className="text-[11px] font-mono text-blue-600 dark:text-blue-400 font-semibold">{st.id}</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">{st.seatNumber} • {st.phone}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{st.course}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{st.department}</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">{st.academicYear} • {st.semester}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 dark:text-white">{st.pickupStop}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-700 dark:text-slate-300">
                      {st.scheduledTime}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">
                      {st.lastBoardingTime !== '—' ? (
                        <span className="text-emerald-700 dark:text-emerald-300 font-semibold">{st.lastBoardingTime} ✓</span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">
                      {st.lastDepartureTime !== '—' ? (
                        <span className="text-sky-700 dark:text-sky-300 font-semibold">{st.lastDepartureTime} ✓</span>
                      ) : (
                        <span className="text-slate-400 dark:text-slate-500">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 sm:px-6 text-right">
                      <Badge
                        variant={
                          st.currentTripStatus === 'Boarded'
                            ? 'success'
                            : st.currentTripStatus === 'Departed'
                            ? 'info'
                            : 'warning'
                        }
                      >
                        {st.currentTripStatus}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Manifest Signature Footer for Print */}
      <div className="hidden print:grid grid-cols-3 gap-6 pt-12 text-xs text-slate-700">
        <div className="border-t border-slate-400 pt-2 text-center">
          <p className="font-bold">Driver Signature</p>
          <p className="text-[10px] text-slate-500">{selectedBus.driverName}</p>
        </div>
        <div className="border-t border-slate-400 pt-2 text-center">
          <p className="font-bold">Attendant Signature</p>
          <p className="text-[10px] text-slate-500">{selectedBus.attendantName}</p>
        </div>
        <div className="border-t border-slate-400 pt-2 text-center">
          <p className="font-bold">Transport Officer Approval</p>
          <p className="text-[10px] text-slate-500">MIT Vishwaprayag University</p>
        </div>
      </div>
    </div>
  );
}

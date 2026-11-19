import React, { useState } from 'react';
import {
  Bus,
  MapPin,
  Clock,
  Users,
  Phone,
  ShieldCheck,
  Edit3,
  Plus,
  AlertTriangle,
  Info,
  Calendar,
  CheckCircle,
  X,
  FileSpreadsheet,
  ArrowRight,
  Gauge
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';
import { useAuth } from '../../context/AuthContext';
import { UNIVERSITY_INFO } from '../../data/mockData';

export function BusManagement() {
  const { buses, students, updateBus, addBus, updateBusStop } = useTransport();
  const { currentRoleId } = useAuth();

  const isStaff = currentRoleId === 'staff';
  const isAdmin = currentRoleId === 'admin';
  const managedBuses = isStaff ? buses.filter(b => b.id === 'BUS-01') : buses;

  const [selectedBusId, setSelectedBusId] = useState(isStaff ? 'BUS-01' : buses[0]?.id || 'BUS-01');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modals
  const [showEditBusModal, setShowEditBusModal] = useState(false);
  const [showAddBusModal, setShowAddBusModal] = useState(false);
  const [showEditStopModal, setShowEditStopModal] = useState(false);
  const [selectedStop, setSelectedStop] = useState(null);
  const [notification, setNotification] = useState(null);

  // Edit Bus Form
  const [busForm, setBusForm] = useState({});
  const [stopForm, setStopForm] = useState({ name: '', scheduledTime: '' });

  const activeBus = managedBuses.find(b => b.id === selectedBusId) || managedBuses[0] || buses[0];

  // Assigned students for selected bus
  const assignedStudents = students.filter(s => s.assignedBus === activeBus.id);

  // Filtered bus list
  const filteredBuses = managedBuses.filter(b => {
    const matchesSearch =
      b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.routeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.driverName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenEditBus = (bus) => {
    if (!isAdmin) return;
    setBusForm({ ...bus });
    setShowEditBusModal(true);
  };

  const handleSaveBusEdit = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    updateBus(busForm.id, busForm);
    setShowEditBusModal(false);
    triggerAlert(`Bus ${busForm.id} (${busForm.vehicleNumber}) details updated successfully.`);
  };

  const handleOpenEditStop = (stop) => {
    if (!isAdmin) return;
    setSelectedStop(stop);
    setStopForm({ name: stop.name, scheduledTime: stop.scheduledTime });
    setShowEditStopModal(true);
  };

  const handleSaveStopEdit = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    updateBusStop(activeBus.id, selectedStop.id, stopForm);
    setShowEditStopModal(false);
    triggerAlert(`Route stop ${stopForm.name} updated to ${stopForm.scheduledTime}.`);
  };

  const triggerAlert = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
              MIT Vishwaprayag University Fleet
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
            University Bus & Route Timetable Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure university buses, assigned drivers, attendants, passenger capacity, and official route stops.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isAdmin && (
            <Button
              variant="primary"
              size="sm"
              icon={Plus}
              onClick={() => {
                setBusForm({
                  id: `BUS-0${buses.length + 1}`,
                  routeNumber: `Route 0${buses.length + 1}`,
                  routeName: `Route 0${buses.length + 1} (Custom Transit)`,
                  vehicleNumber: 'MH-14/XX-0000',
                  driverName: 'New Driver',
                  driverPhone: '+91 98000 00000 (Sample)',
                  attendantName: 'New Attendant',
                  capacity: 50,
                  status: 'Parked',
                  speed: 0,
                  nextStop: 'MIT-VPU Campus',
                  etaNextStop: '08:10 AM',
                  stops: [
                    { id: 'S-01', name: 'Starting Point', scheduledTime: '07:15 AM', order: 1 },
                    { id: 'S-02', name: 'MIT-VPU Campus', scheduledTime: '08:10 AM', order: 2 }
                  ]
                });
                setShowAddBusModal(true);
              }}
            >
              Register University Bus
            </Button>
          )}
        </div>
      </div>

      {/* Official Timetable Notice Banner */}
      <div className="p-4 bg-amber-50/90 rounded-2xl border border-amber-200 text-amber-900 flex items-start gap-3 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-amber-950 flex items-center gap-2">
            <span>Historical / Sample Schedule Notice</span>
            <span className="text-[10px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full font-bold">
              24 AUG 2026 – 12 SEP 2026
            </span>
          </p>
          <p className="text-amber-800 leading-relaxed text-xs">
            {UNIVERSITY_INFO.scheduleNotice} Route stops and timings are preserved exactly as designated by university administration and can be updated using the edit controls below.
          </p>
        </div>
      </div>

      {/* Feedback Toast */}
      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs sm:text-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-emerald-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bus Selector Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredBuses.map((bus) => {
          const isSelected = bus.id === activeBus.id;
          const assignedCount = students.filter(s => s.assignedBus === bus.id).length;

          return (
            <div
              key={bus.id}
              onClick={() => setSelectedBusId(bus.id)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-blue-50/70 border-blue-500 shadow-md ring-2 ring-blue-500/20'
                  : 'bg-white hover:bg-slate-50 border-slate-200/90 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {bus.id}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{bus.routeNumber}</h4>
                    <p className="text-[10px] text-slate-400 font-mono">{bus.vehicleNumber}</p>
                  </div>
                </div>
                <Badge
                  variant={
                    bus.status === 'In Transit'
                      ? 'primary'
                      : bus.status === 'Delayed'
                      ? 'warning'
                      : 'default'
                  }
                  size="sm"
                >
                  {bus.status}
                </Badge>
              </div>

              <p className="text-xs font-semibold text-slate-700 truncate">{bus.routeName}</p>

              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Students: <strong className="text-slate-800">{assignedCount}</strong></span>
                <span>Stops: <strong className="text-slate-800">{bus.stops?.length || 0}</strong></span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Bus Detailed Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Route Stops Timetable Table */}
        <div className="lg:col-span-8 space-y-6">
          <Card>
            <CardHeader
              title={`${activeBus.routeNumber} – Ordered Route Stops & Scheduled Timings`}
              subtitle={`Vehicle: ${activeBus.vehicleNumber} (Sample) • Driver: ${activeBus.driverName} (Sample) • Attendant: ${activeBus.attendantName} (Sample)`}
              action={
                isAdmin && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={Edit3}
                      onClick={() => handleOpenEditBus(activeBus)}
                    >
                      Edit Bus Info
                    </Button>
                  </div>
                )
              }
            />

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 sm:px-6 w-16">Stop #</th>
                    <th className="py-3 px-4">Designated Location / Chowk</th>
                    <th className="py-3 px-4">Scheduled Morning Time</th>
                    <th className="py-3 px-4">Allocated Students</th>
                    {isAdmin && <th className="py-3 px-4 sm:px-6 text-right">Edit Timing</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {activeBus.stops?.map((stop, index) => {
                    const stopStudentCount = students.filter(
                      s => s.assignedBus === activeBus.id && s.pickupStop === stop.name
                    ).length;

                    const isCampus = stop.name.includes('Campus');

                    return (
                      <tr
                        key={stop.id || index}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isCampus ? 'bg-blue-50/40 font-semibold text-blue-900' : ''
                        }`}
                      >
                        <td className="py-3 px-4 sm:px-6 font-mono text-slate-500">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            isCampus ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {index + 1}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 flex items-center gap-2">
                            <span>{stop.name}</span>
                            {isCampus && (
                              <Badge variant="primary" size="sm">
                                Final Destination
                              </Badge>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400">Solapur City Corridor</div>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-800">
                          <span className="inline-flex items-center gap-1.5 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                            <Clock className="w-3.5 h-3.5 text-blue-600" />
                            {stop.scheduledTime}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-xs font-medium text-slate-600">
                            {stopStudentCount} student{stopStudentCount !== 1 ? 's' : ''}
                          </span>
                        </td>
                        {isAdmin && (
                          <td className="py-3 px-4 sm:px-6 text-right">
                            <button
                              onClick={() => handleOpenEditStop(stop)}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Edit Timing"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Column (4 cols): Bus Telemetry & Assigned Students List */}
        <div className="lg:col-span-4 space-y-6">
          {/* Driver & Bus Specs Card */}
          <Card className="p-5 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Vehicle & Crew Details (Sample Data)
            </h4>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-slate-500">Registration:</span>
                <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                  {activeBus.vehicleNumber} (Sample)
                </span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-slate-500">Seating Capacity:</span>
                <span className="font-semibold text-slate-800">{activeBus.capacity} Passengers</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-slate-500">Primary Driver:</span>
                <span className="font-semibold text-slate-900">{activeBus.driverName}</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-slate-500">Driver Phone:</span>
                <span className="font-mono font-semibold text-blue-600">{activeBus.driverPhone} (Sample)</span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Bus Attendant:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{activeBus.attendantName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Next Scheduled Stop:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{activeBus.nextStop} ({activeBus.etaNextStop})</span>
              </div>
            </div>
          </Card>

          {/* Assigned Students Summary */}
          <Card className="p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Assigned Students ({assignedStudents.length} Sample Enrolled)
              </h4>
              <Badge variant="navy" size="sm">
                Capacity: {assignedStudents.length}/{activeBus.capacity}
              </Badge>
            </div>

            <div className="mt-3 max-h-72 overflow-y-auto space-y-2">
              {assignedStudents.length === 0 ? (
                <p className="text-xs text-slate-400 dark:text-slate-500 py-4 text-center">No students currently assigned to this bus.</p>
              ) : (
                assignedStudents.map((st) => (
                  <div key={st.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{st.name}</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-400 font-mono">{st.id} • {st.pickupStop}</p>
                    </div>
                    <Badge variant={st.biometricStatus === 'Enrolled' ? 'success' : 'warning'} size="sm">
                      {st.biometricStatus}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* EDIT BUS MODAL */}
      {showEditBusModal && isAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900">Edit University Bus – {busForm.id}</h3>
              <button onClick={() => setShowEditBusModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBusEdit} className="p-6 space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Route Title / Corridor</label>
                <input
                  type="text"
                  required
                  value={busForm.routeName}
                  onChange={(e) => setBusForm({ ...busForm, routeName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Vehicle Registration #</label>
                  <input
                    type="text"
                    required
                    value={busForm.vehicleNumber}
                    onChange={(e) => setBusForm({ ...busForm, vehicleNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Seating Capacity</label>
                  <input
                    type="number"
                    value={busForm.capacity}
                    onChange={(e) => setBusForm({ ...busForm, capacity: parseInt(e.target.value) || 50 })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver Name</label>
                  <input
                    type="text"
                    value={busForm.driverName}
                    onChange={(e) => setBusForm({ ...busForm, driverName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver Contact</label>
                  <input
                    type="text"
                    value={busForm.driverPhone}
                    onChange={(e) => setBusForm({ ...busForm, driverPhone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Attendant Name</label>
                  <input
                    type="text"
                    value={busForm.attendantName}
                    onChange={(e) => setBusForm({ ...busForm, attendantName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Bus Status</label>
                  <select
                    value={busForm.status}
                    onChange={(e) => setBusForm({ ...busForm, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="In Transit">In Transit</option>
                    <option value="Stopped">Stopped</option>
                    <option value="Delayed">Delayed</option>
                    <option value="GPS Unavailable">GPS Unavailable</option>
                    <option value="Parked">Parked</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setShowEditBusModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT STOP MODAL */}
      {showEditStopModal && selectedStop && isAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900">Edit Route Stop & Time</h3>
              <button onClick={() => setShowEditStopModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStopEdit} className="p-5 space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Stop / Chowk Name</label>
                <input
                  type="text"
                  required
                  value={stopForm.name}
                  onChange={(e) => setStopForm({ ...stopForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Scheduled Morning Pickup Time</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 07:25 AM"
                  value={stopForm.scheduledTime}
                  onChange={(e) => setStopForm({ ...stopForm, scheduledTime: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setShowEditStopModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Update Stop
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD BUS MODAL */}
      {showAddBusModal && isAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-900">Register University Bus</h3>
              <button onClick={() => setShowAddBusModal(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addBus(busForm);
                setShowAddBusModal(false);
                triggerAlert(`Bus ${busForm.id} registered.`);
              }}
              className="p-6 space-y-4 text-xs sm:text-sm"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Bus ID</label>
                  <input
                    type="text"
                    required
                    value={busForm.id}
                    onChange={(e) => setBusForm({ ...busForm, id: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Vehicle Registration #</label>
                  <input
                    type="text"
                    required
                    value={busForm.vehicleNumber}
                    onChange={(e) => setBusForm({ ...busForm, vehicleNumber: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Route Corridor Title</label>
                <input
                  type="text"
                  required
                  value={busForm.routeName}
                  onChange={(e) => setBusForm({ ...busForm, routeName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver Name</label>
                  <input
                    type="text"
                    value={busForm.driverName}
                    onChange={(e) => setBusForm({ ...busForm, driverName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Driver Contact</label>
                  <input
                    type="text"
                    value={busForm.driverPhone}
                    onChange={(e) => setBusForm({ ...busForm, driverPhone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setShowAddBusModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Register Bus
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

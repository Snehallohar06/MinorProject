import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import {
  Radio,
  Info,
  Gauge,
  Navigation,
  Users as UsersIcon,
  Phone
} from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { useTransport } from '../../context/TransportContext';
import { useAuth } from '../../context/AuthContext';
import { UNIVERSITY_INFO } from '../../data/mockData';

// Custom Glowing Violet Bus Marker Generator
const createBusIcon = (busId, isSelected = false) => {
  const bg = isSelected
    ? 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)'
    : 'linear-gradient(135deg, #334155 0%, #1e293b 100%)';
  const glow = isSelected
    ? '0 0 0 6px rgba(124, 58, 237, 0.28), 0 6px 18px rgba(124, 58, 237, 0.65)'
    : '0 4px 12px rgba(0, 0, 0, 0.45)';
  const size = isSelected ? 40 : 32;

  return L.divIcon({
    className: 'custom-bus-marker',
    html: `
      <div style="background: ${bg}; width: ${size}px; height: ${size}px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; border: 2px solid rgba(255,255,255,0.9); box-shadow: ${glow}; font-weight: 800; font-size: 11px; letter-spacing: -0.02em;">
        ${busId.replace('BUS-0', 'B')}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -22],
  });
};

const createStopIcon = (order, isCampus = false) => {
  return L.divIcon({
    className: 'custom-stop-marker',
    html: `
      <div style="background: ${isCampus ? 'linear-gradient(135deg, #10b981, #059669)' : '#1e1b4b'}; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 2px solid ${isCampus ? '#a7f3d0' : '#a78bfa'}; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.45); font-size: 10px; font-weight: 700;">
        ${order}
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -14],
  });
};

export function LiveBusTracking() {
  const { buses, students } = useTransport();
  const { currentRoleId } = useAuth();

  const isAssignedOnly = currentRoleId === 'parent' || currentRoleId === 'student' || currentRoleId === 'staff';
  const displayBuses = isAssignedOnly ? buses.filter((b) => b.id === 'BUS-01') : buses;

  const [selectedBusId, setSelectedBusId] = useState(isAssignedOnly ? 'BUS-01' : buses[0]?.id || 'BUS-01');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const selectedBus = displayBuses.find((b) => b.id === selectedBusId) || displayBuses[0] || buses[0];
  const assignedStudentsCount = students.filter((s) => s.assignedBus === selectedBus.id).length;

  const routePolylineCoords =
    selectedBus.stops
      ?.filter((s) => s.coordinates && s.coordinates.length === 2)
      ?.map((s) => s.coordinates) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/15 px-2.5 py-0.5 rounded-full border border-violet-200 dark:border-violet-400/30">
              MIT Vishwaprayag University • Solapur Region
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1.5">
            Live GPS University Bus Fleet Tracking
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            OpenStreetMap telemetry for university buses operating across Solapur pickup corridors.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-400/30 shadow-sm">
            <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-500 dark:text-emerald-400" />
            Simulated GPS Feed Active
          </span>
        </div>
      </div>

      {/* Prototype GPS Notice */}
      <div className="p-4 rounded-2xl bg-violet-50/70 dark:bg-violet-500/[0.08] border border-violet-200/80 dark:border-violet-400/20 text-violet-950 dark:text-indigo-100 flex items-start gap-3 text-xs sm:text-sm backdrop-blur-md">
        <Info className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold flex items-center gap-2">
            <span>Prototype GPS Notice</span>
            <span className="text-[10px] bg-violet-200/80 dark:bg-violet-500/25 text-violet-900 dark:text-violet-200 px-2 py-0.5 rounded-full font-semibold">
              Simulated Telemetry
            </span>
          </p>
          <p className="text-slate-600 dark:text-slate-300/85 text-xs leading-relaxed">
            {UNIVERSITY_INFO.gpsNotice} Waypoints for designated route stops represent approximate Solapur municipal locations until IoT hardware telematics are linked.
          </p>
        </div>
      </div>

      {/* Bus Selector Pills & Status Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {displayBuses.map((bus) => {
            const isSelected = bus.id === selectedBus.id;
            return (
              <button
                key={bus.id}
                onClick={() => setSelectedBusId(bus.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all duration-200 whitespace-nowrap ${
                  isSelected
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-white/20 shadow-violet-glow'
                    : 'bg-white dark:bg-white/[0.04] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.1] hover:border-violet-400/40 dark:hover:bg-white/[0.08]'
                }`}
              >
                {bus.id} • {bus.routeNumber}
              </button>
            );
          })}
        </div>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3.5 py-2 bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-white/[0.1] rounded-full text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
        >
          <option value="ALL">All Statuses</option>
          <option value="In Transit">In Transit</option>
          <option value="Delayed">Delayed</option>
          <option value="Stopped">Stopped</option>
          <option value="GPS Unavailable">GPS Unavailable</option>
          <option value="Parked">Parked</option>
        </select>
      </div>

      {/* Map & Telemetry Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Map (8 cols) */}
        <div className="lg:col-span-8">
          <Card className="overflow-hidden h-[550px] relative flex flex-col">
            <MapContainer
              center={[selectedBus.lat || 17.6599, selectedBus.lng || 75.9064]}
              zoom={13}
              scrollWheelZoom={true}
              className="w-full h-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {routePolylineCoords.length > 1 && (
                <Polyline
                  positions={routePolylineCoords}
                  color="#8b5cf6"
                  weight={4}
                  opacity={0.85}
                  dashArray="8, 8"
                />
              )}

              {selectedBus.stops?.map((stop, idx) => (
                <Marker
                  key={stop.id || idx}
                  position={stop.coordinates || [17.6599 + idx * 0.002, 75.9064 + idx * 0.002]}
                  icon={createStopIcon(idx + 1, stop.name.includes('Campus'))}
                >
                  <Popup>
                    <div className="p-1 space-y-0.5">
                      <p className="font-bold text-xs">
                        Stop #{idx + 1}: {stop.name}
                      </p>
                      <p className="text-[11px] opacity-75 font-mono">Scheduled: {stop.scheduledTime}</p>
                      {stop.name.includes('Campus') && (
                        <p className="text-[10px] text-emerald-400 font-bold">MIT-VPU Campus Destination</p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              ))}

              {displayBuses.map((bus) => {
                const isSelected = bus.id === selectedBus.id;
                return (
                  <Marker
                    key={bus.id}
                    position={[bus.lat, bus.lng]}
                    icon={createBusIcon(bus.id, isSelected)}
                    eventHandlers={{
                      click: () => setSelectedBusId(bus.id),
                    }}
                  >
                    <Popup>
                      <div className="p-1 space-y-1">
                        <h4 className="font-bold text-xs">
                          {bus.id} — {bus.routeNumber}
                        </h4>
                        <p className="text-[11px] opacity-80 font-mono">{bus.vehicleNumber} (Sample)</p>
                        <p className="text-[11px] opacity-80">
                          Speed: {bus.speed} km/h • Next: {bus.nextStop}
                        </p>
                        <p className="text-[11px] opacity-80">
                          Driver: {bus.driverName} ({bus.driverPhone})
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>

            {/* Floating Glassmorphic Telemetry HUD */}
            <div className="absolute bottom-4 left-4 right-4 z-[400] bg-white/92 dark:bg-[#0a081d]/88 backdrop-blur-2xl rounded-2xl p-4 border border-slate-200 dark:border-white/[0.12] shadow-glass flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-500 text-white flex items-center justify-center font-bold text-sm shadow-violet-glow">
                  {selectedBus.id}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{selectedBus.routeName}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {selectedBus.vehicleNumber} • {selectedBus.driverName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-5 text-xs font-semibold">
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase">Speed</span>
                  <span className="text-slate-900 dark:text-white font-mono">{selectedBus.speed} km/h</span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase">Approaching</span>
                  <span className="text-violet-600 dark:text-violet-300 truncate max-w-[140px] block">
                    {selectedBus.nextStop}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase">ETA</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                    {selectedBus.etaNextStop}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase">Occupancy</span>
                  <span className="text-slate-900 dark:text-white">
                    {selectedBus.currentOccupancy}/{selectedBus.capacity}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Telemetry Panel (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-5 space-y-3.5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Telemetry &amp; GPS Health
              </h4>
              <Badge variant={selectedBus.status === 'In Transit' ? 'primary' : 'default'} size="sm" dot>
                {selectedBus.status}
              </Badge>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-violet-400" /> Route Corridor
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedBus.routeNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Registration</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {selectedBus.vehicleNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Gauge className="w-3.5 h-3.5 text-violet-400" /> Current Speed
                </span>
                <span className="font-mono font-bold text-violet-600 dark:text-violet-300">
                  {selectedBus.speed} km/h
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Last GPS Ping</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                  {selectedBus.lastGpsUpdate}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <UsersIcon className="w-3.5 h-3.5 text-violet-400" /> Assigned Students
                </span>
                <span className="font-bold text-slate-900 dark:text-white">{assignedStudentsCount} Enrolled</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-violet-400" /> Driver Contact
                </span>
                <span className="font-mono text-violet-600 dark:text-violet-300 font-semibold">
                  {selectedBus.driverPhone}
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3.5">
              Route Stop Progression ({selectedBus.stops?.length || 0} Stops)
            </h4>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {selectedBus.stops?.map((stop, idx) => {
                const isNext = stop.name === selectedBus.nextStop;
                const isCampus = stop.name.includes('Campus');

                return (
                  <div
                    key={stop.id || idx}
                    className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                      isNext
                        ? 'bg-violet-50 dark:bg-violet-500/20 border-violet-400 dark:border-violet-400/50 font-bold text-violet-900 dark:text-white shadow-sm'
                        : isCampus
                        ? 'bg-emerald-50/70 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-400/35 font-semibold text-emerald-900 dark:text-emerald-200'
                        : 'bg-slate-50 dark:bg-white/[0.03] border-slate-100 dark:border-white/[0.06] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                          isNext
                            ? 'bg-violet-600 text-white shadow-[0_0_10px_rgba(124,58,237,0.8)]'
                            : isCampus
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate">{stop.name}</span>
                    </div>

                    <div className="text-right shrink-0 ml-2">
                      <span className="font-mono text-[11px] font-semibold">{stop.scheduledTime}</span>
                      {isNext && (
                        <span className="block text-[9px] uppercase tracking-wider text-violet-600 dark:text-violet-300">
                          Next Stop
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

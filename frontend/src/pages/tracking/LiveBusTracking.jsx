import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import {
  Bus,
  MapPin,
  Clock,
  Phone,
  ShieldCheck,
  Radio,
  Gauge,
  Navigation,
  AlertTriangle,
  Info,
  Calendar,
  CheckCircle
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';
import { useAuth } from '../../context/AuthContext';
import { UNIVERSITY_INFO } from '../../data/mockData';

// Custom Marker Generator
const createBusIcon = (busId, color = '#2563eb', isSelected = false) => {
  return L.divIcon({
    className: 'custom-bus-marker',
    html: `
      <div style="background-color: ${color}; width: ${isSelected ? '38px' : '32px'}; height: ${isSelected ? '38px' : '32px'}; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; border: 2px solid white; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3); font-weight: 800; font-size: 11px;">
        ${busId.replace('BUS-0', 'B')}
      </div>
    `,
    iconSize: [isSelected ? 38 : 32, isSelected ? 38 : 32],
    iconAnchor: [isSelected ? 19 : 16, isSelected ? 19 : 16],
    popupAnchor: [0, -20],
  });
};

const createStopIcon = (order, isCampus = false) => {
  return L.divIcon({
    className: 'custom-stop-marker',
    html: `
      <div style="background-color: ${isCampus ? '#16a34a' : '#475569'}; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 2px solid white; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.25); font-size: 10px; font-weight: 700;">
        ${order}
      </div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
  });
};

export function LiveBusTracking() {
  const { buses, students } = useTransport();
  const { currentRoleId } = useAuth();

  const isAssignedOnly = currentRoleId === 'parent' || currentRoleId === 'student' || currentRoleId === 'staff';
  const displayBuses = isAssignedOnly ? buses.filter(b => b.id === 'BUS-01') : buses;

  const [selectedBusId, setSelectedBusId] = useState(isAssignedOnly ? 'BUS-01' : buses[0]?.id || 'BUS-01');
  const [filterRoute, setFilterRoute] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const selectedBus = displayBuses.find(b => b.id === selectedBusId) || displayBuses[0] || buses[0];

  const assignedStudentsCount = students.filter(s => s.assignedBus === selectedBus.id).length;

  // Filtered buses list
  const filteredBuses = displayBuses.filter(bus => {
    const matchesRoute = filterRoute === 'ALL' || bus.routeNumber === filterRoute;
    const matchesStatus = filterStatus === 'ALL' || bus.status === filterStatus;
    return matchesRoute && matchesStatus;
  });

  // Extract stop coordinates for polyline route display
  const routePolylineCoords = selectedBus.stops
    ?.filter(s => s.coordinates && s.coordinates.length === 2)
    ?.map(s => s.coordinates) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-full border border-blue-100 dark:border-blue-900">
              MIT Vishwaprayag University • Solapur Region
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            Simulated GPS University Bus Fleet Tracking
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            OpenStreetMap simulated positioning for university buses operating across Solapur pickup corridors (Demo Mode).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800">
            <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-600 dark:text-emerald-400" />
            Simulated GPS Feed Active
          </span>
        </div>
      </div>

      {/* Prominent Prototype & GPS Transparency Notice */}
      <div className="p-4 bg-blue-50/80 rounded-2xl border border-blue-200 text-blue-900 flex items-start gap-3 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-blue-950 flex items-center gap-2">
            <span>Prototype GPS Notice</span>
            <span className="text-[10px] bg-blue-200 text-blue-900 px-2 py-0.5 rounded-full font-bold">
              Simulated Telemetry
            </span>
          </p>
          <p className="text-blue-800 text-xs leading-relaxed">
            {UNIVERSITY_INFO.gpsNotice} Waypoints for the designated route stops (Vimantal Gate, Antrolikar Nagar, Old IMS, Asara Chowk to MIT-VPU Campus) represent approximate Solapur municipal locations until IoT hardware telematics are linked.
          </p>
        </div>
      </div>

      {/* Filter and Bus Quick Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Bus Toggles */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {displayBuses.map((bus) => {
            const isSelected = bus.id === selectedBus.id;
            return (
              <button
                key={bus.id}
                onClick={() => setSelectedBusId(bus.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {bus.id} • {bus.routeNumber}
              </button>
            );
          })}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="In Transit">In Transit</option>
            <option value="Delayed">Delayed</option>
            <option value="Stopped">Stopped</option>
            <option value="GPS Unavailable">GPS Unavailable</option>
            <option value="Parked">Parked</option>
          </select>
        </div>
      </div>

      {/* Map & Telemetry Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Interactive Leaflet Map */}
        <div className="lg:col-span-8 space-y-4">
          <Card className="overflow-hidden h-[540px] relative border-slate-200 shadow-sm flex flex-col">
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

              {/* Route line for selected bus */}
              {routePolylineCoords.length > 1 && (
                <Polyline
                  positions={routePolylineCoords}
                  color="#2563eb"
                  weight={4}
                  opacity={0.7}
                  dashArray="6, 6"
                />
              )}

              {/* Stops for selected bus */}
              {selectedBus.stops?.map((stop, idx) => (
                <Marker
                  key={stop.id || idx}
                  position={stop.coordinates || [17.6599 + idx * 0.002, 75.9064 + idx * 0.002]}
                  icon={createStopIcon(idx + 1, stop.name.includes('Campus'))}
                >
                  <Popup>
                    <div className="p-1 space-y-0.5 text-slate-800">
                      <p className="font-bold text-xs">Stop #{idx + 1}: {stop.name}</p>
                      <p className="text-[11px] text-slate-500 font-mono">Scheduled: {stop.scheduledTime}</p>
                      {stop.name.includes('Campus') && (
                        <p className="text-[10px] text-emerald-700 font-bold">MIT-VPU Campus Destination</p>
                      )}
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* All Buses Markers */}
              {displayBuses.map((bus) => {
                const isSelected = bus.id === selectedBus.id;
                return (
                  <Marker
                    key={bus.id}
                    position={[bus.lat, bus.lng]}
                    icon={createBusIcon(
                      bus.id,
                      isSelected ? '#2563eb' : '#475569',
                      isSelected
                    )}
                    eventHandlers={{
                      click: () => setSelectedBusId(bus.id),
                    }}
                  >
                    <Popup>
                      <div className="p-1 space-y-1 text-slate-800">
                        <h4 className="font-bold text-xs">{bus.id} — {bus.routeNumber}</h4>
                        <p className="text-[11px] text-slate-600 font-mono">{bus.vehicleNumber} (Sample)</p>
                        <p className="text-[11px] text-slate-500">Speed: {bus.speed} km/h • Next: {bus.nextStop}</p>
                        <p className="text-[11px] text-slate-500">Driver: {bus.driverName} ({bus.driverPhone} Sample)</p>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>

            {/* Float Overlay on Map */}
            <div className="absolute bottom-4 left-4 right-4 z-[400] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  {selectedBus.id}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{selectedBus.routeName}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    Vehicle: {selectedBus.vehicleNumber} (Sample) • Driver: {selectedBus.driverName} (Sample)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-semibold">
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase">Speed</span>
                  <span className="text-slate-800 dark:text-slate-200 font-mono">{selectedBus.speed} km/h</span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase">Approaching</span>
                  <span className="text-blue-600 dark:text-blue-400 truncate max-w-[140px] block">{selectedBus.nextStop}</span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase">ETA Stop</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-mono">{selectedBus.etaNextStop}</span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-500 block text-[10px] uppercase">Occupancy</span>
                  <span className="text-slate-800 dark:text-slate-200">{selectedBus.currentOccupancy}/{selectedBus.capacity}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column (4 cols): Detailed Selected Bus Information */}
        <div className="lg:col-span-4 space-y-4">
          {/* Active Bus Telemetry Card */}
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Simulated Telemetry & Prototype GPS Health
              </h4>
              <Badge
                variant={selectedBus.status === 'In Transit' ? 'primary' : 'default'}
                size="sm"
              >
                {selectedBus.status} (Demo)
              </Badge>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Route Corridor:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedBus.routeNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Vehicle Registration:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{selectedBus.vehicleNumber} (Sample)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Current Speed:</span>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{selectedBus.speed} km/h (Simulated)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Last GPS Ping:</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{selectedBus.lastGpsUpdate} (Demo)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Assigned Students:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{assignedStudentsCount} Enrolled (Sample)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Driver Contact:</span>
                <span className="font-mono text-blue-600 dark:text-blue-400 font-semibold">{selectedBus.driverPhone} (Sample)</span>
              </div>
            </div>
          </Card>

          {/* Route Stops Sequence */}
          <Card className="p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">
              Route Stop Progression ({selectedBus.stops?.length || 0} Stops)
            </h4>

            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {selectedBus.stops?.map((stop, idx) => {
                const isNext = stop.name === selectedBus.nextStop;
                const isCampus = stop.name.includes('Campus');

                return (
                  <div
                    key={stop.id || idx}
                    className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                      isNext
                        ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-400 dark:border-blue-700 font-bold text-blue-900 dark:text-blue-200'
                        : isCampus
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 font-semibold text-emerald-900 dark:text-emerald-200'
                        : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isNext ? 'bg-blue-600 text-white' : isCampus ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {idx + 1}
                      </span>
                      <span className="truncate max-w-[170px]">{stop.name}</span>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono text-[11px] font-semibold">{stop.scheduledTime}</span>
                      {isNext && (
                        <span className="block text-[9px] uppercase tracking-wider text-blue-600">Next Stop</span>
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

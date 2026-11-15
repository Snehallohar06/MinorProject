import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Bus, Navigation, Phone, ShieldCheck, MapPin, Gauge, Radio } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { MOCK_BUSES } from '../../data/mockData';

// Custom Leaflet icon for buses
const createBusIcon = (color = '#2563eb') => {
  return L.divIcon({
    className: 'custom-bus-marker',
    html: `
      <div style="background-color: ${color}; width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; border: 2px solid white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2);">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 6v6"/>
          <path d="M15 6v6"/>
          <path d="M2 12h19.6"/>
          <path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4C2.9 6 1.9 6.8 1.6 7.8L.2 12.8c-.1.4-.2.8-.2 1.2 0 .4.1.8.2 1.2.3 1.1.8 2.8.8 2.8h3"/>
          <circle cx="7" cy="18" r="2"/>
          <path d="M9 18h5"/>
          <circle cx="16" cy="18" r="2"/>
        </svg>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -20],
  });
};

export function LiveBusTracking() {
  const [selectedBus, setSelectedBus] = useState(MOCK_BUSES[0]);

  return (
    <div className="space-y-6">
      {/* Page Title & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Live GPS Fleet Tracking
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            OpenStreetMap live location tracking with speed, occupancy, and stop telemetry.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
            <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-600" />
            GPS Feed Live (1s Interval)
          </span>
        </div>
      </div>

      {/* Map & Bus Selector Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Interactive Map */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="overflow-hidden h-[540px] relative border-slate-200/90 shadow-sm flex flex-col">
            <MapContainer
              center={[selectedBus.lat, selectedBus.lng]}
              zoom={13}
              scrollWheelZoom={true}
              className="w-full h-full"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {MOCK_BUSES.map((bus) => (
                <Marker
                  key={bus.id}
                  position={[bus.lat, bus.lng]}
                  icon={createBusIcon(bus.id === selectedBus.id ? '#2563eb' : '#64748b')}
                  eventHandlers={{
                    click: () => setSelectedBus(bus),
                  }}
                >
                  <Popup>
                    <div className="p-1 space-y-1 text-slate-800">
                      <h4 className="font-bold text-xs">{bus.id} - {bus.routeNumber}</h4>
                      <p className="text-[11px] text-slate-500">Speed: {bus.speed} km/h • Next: {bus.nextStop}</p>
                      <p className="text-[11px] text-slate-500">Driver: {bus.driverName}</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>

            {/* Float overlay with selected bus metadata */}
            <div className="absolute bottom-4 left-4 right-4 z-[400] bg-white/95 backdrop-blur-md rounded-2xl p-4 border border-slate-200 shadow-lg flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  {selectedBus.id}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{selectedBus.routeNumber}</h4>
                  <p className="text-xs text-slate-500">Vehicle: {selectedBus.vehicleNumber} • Driver: {selectedBus.driverName}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-semibold">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Speed</span>
                  <span className="text-slate-800">{selectedBus.speed} km/h</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">ETA Stop</span>
                  <span className="text-blue-600">{selectedBus.etaNextStop}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Students</span>
                  <span className="text-emerald-600">{selectedBus.currentOccupancy}/{selectedBus.capacity}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Fleet List Selector & Details */}
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="Select Active Bus"
              subtitle="Click to locate and monitor"
            />
            <div className="p-3 space-y-2">
              {MOCK_BUSES.map((bus) => {
                const isSelected = bus.id === selectedBus.id;
                return (
                  <button
                    key={bus.id}
                    onClick={() => setSelectedBus(bus)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-blue-50/70 border-blue-400 shadow-sm'
                        : 'bg-white hover:bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${bus.status === 'In Transit' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        <h4 className="text-xs font-bold text-slate-900">{bus.id}</h4>
                      </div>
                      <Badge variant={bus.status === 'In Transit' ? 'primary' : 'default'} size="sm">
                        {bus.status}
                      </Badge>
                    </div>

                    <p className="text-xs font-medium text-slate-700 mt-1 truncate">{bus.routeNumber}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-100">
                      <span>Next: {bus.nextStop}</span>
                      <span className="font-semibold text-slate-700">{bus.etaNextStop}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Emergency / Dispatch Quick Card */}
          <Card className="p-4 bg-slate-900 text-white">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Transit Control Radio</h4>
            <p className="text-xs text-slate-400 mt-1">Direct two-way dispatch channel connected to driver console.</p>
            <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
              <span className="text-slate-400">Driver Phone:</span>
              <span className="font-mono text-blue-400 font-semibold">{selectedBus.driverPhone}</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

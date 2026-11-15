import React from 'react';
import { Bus, MapPin, Users, Phone, CheckCircle, AlertCircle, ScanFace } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { MOCK_BUSES } from '../../data/mockData';
import { NavLink } from 'react-router-dom';

export function StaffDashboard() {
  const assignedBus = MOCK_BUSES[0];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="primary">On Duty</Badge>
            <span className="text-xs text-slate-500 font-mono">Shift #4402 - Morning Route</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">Driver & Attendant Console</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Assigned to: <strong className="text-slate-800">{assignedBus.routeNumber}</strong> ({assignedBus.id})
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <NavLink to="/attendance">
            <Button variant="primary" icon={ScanFace}>
              Open Scanner
            </Button>
          </NavLink>
          <NavLink to="/tracking">
            <Button variant="secondary" icon={MapPin}>
              Route Map
            </Button>
          </NavLink>
        </div>
      </div>

      {/* Grid of bus telemetry & boarding count */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Current Occupancy</p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-slate-900">{assignedBus.currentOccupancy}</h3>
            <span className="text-sm text-slate-500">/ {assignedBus.capacity} seats</span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full"
              style={{ width: `${(assignedBus.currentOccupancy / assignedBus.capacity) * 100}%` }}
            />
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Next Stop ETA</p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-blue-600">{assignedBus.etaNextStop}</h3>
          </div>
          <p className="text-xs text-slate-500 mt-3 truncate">{assignedBus.nextStop}</p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Bus Telemetry</p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-emerald-600">{assignedBus.speed}</h3>
            <span className="text-sm text-slate-500">km/h</span>
          </div>
          <p className="text-xs text-slate-500 mt-3">Fuel: {assignedBus.fuelLevel}% • GPS: Locked</p>
        </Card>
      </div>

      {/* Route Stops Checklist */}
      <Card>
        <CardHeader
          title="Morning Pickup Manifest & Route Checklist"
          subtitle="Real-time check-off as students board the vehicle"
        />
        <CardContent>
          <div className="space-y-3">
            {[
              { stop: 'Oakwood Heights Blvd', time: '07:30 AM', expected: 8, boarded: 8, status: 'Completed' },
              { stop: 'Pinecrest Crossway', time: '07:42 AM', expected: 12, boarded: 12, status: 'Completed' },
              { stop: 'Green Valley Arch', time: '07:55 AM', expected: 8, boarded: 8, status: 'Approaching' },
              { stop: 'School Campus Terminal', time: '08:15 AM', expected: 28, boarded: 0, status: 'Pending' },
            ].map((s, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                      s.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : s.status === 'Approaching'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <h5 className="text-xs sm:text-sm font-semibold text-slate-900">{s.stop}</h5>
                    <p className="text-[11px] text-slate-400">Scheduled: {s.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-slate-600 hidden sm:inline">
                    {s.boarded} / {s.expected} boarded
                  </span>
                  <Badge
                    variant={
                      s.status === 'Completed'
                        ? 'success'
                        : s.status === 'Approaching'
                        ? 'primary'
                        : 'default'
                    }
                  >
                    {s.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

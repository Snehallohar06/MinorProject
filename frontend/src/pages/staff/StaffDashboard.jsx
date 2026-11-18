import React from 'react';
import { NavLink } from 'react-router-dom';
import { Bus, MapPin, Users, Phone, CheckCircle, AlertCircle, ScanFace, FileSpreadsheet } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';

export function StaffDashboard() {
  const { buses, students } = useTransport();

  const assignedBus = buses[0]; // BUS-01 (Route 01: Vimantal Gate to MIT-VPU Campus)
  const assignedStudents = students.filter(s => s.assignedBus === assignedBus.id);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm transition-colors">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="primary">On Duty</Badge>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">Morning Campus Transit • Shift #101</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Transport Staff & Driver Console</h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Assigned Vehicle: <strong className="text-slate-800 dark:text-white">{assignedBus.id} ({assignedBus.vehicleNumber} Sample)</strong> — {assignedBus.routeName}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <NavLink to="/attendance">
            <Button variant="primary" icon={ScanFace}>
              Doorway Scanner (Demo)
            </Button>
          </NavLink>
          <NavLink to="/manifest">
            <Button variant="secondary" icon={FileSpreadsheet}>
              Passenger Manifest
            </Button>
          </NavLink>
          <NavLink to="/tracking">
            <Button variant="secondary" icon={MapPin}>
              Simulated Route
            </Button>
          </NavLink>
        </div>
      </div>

      {/* Grid of bus telemetry & boarding count */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500">Current Occupancy (Sample)</p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">{assignedBus.currentOccupancy}</h3>
            <span className="text-sm text-slate-500 dark:text-slate-400">/ {assignedBus.capacity} seats</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-blue-600 h-full rounded-full transition-all"
              style={{ width: `${(assignedBus.currentOccupancy / assignedBus.capacity) * 100}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2">{assignedStudents.length} students assigned to this route (Sample)</p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500">Next Scheduled Stop</p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 font-mono">{assignedBus.etaNextStop}</h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 font-semibold truncate">{assignedBus.nextStop}</p>
        </Card>

        <Card className="p-5">
          <p className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500">Vehicle Speed & Fuel</p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">{assignedBus.speed}</h3>
            <span className="text-sm text-slate-500 dark:text-slate-400">km/h</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Fuel: {assignedBus.fuelLevel}% • GPS: Simulated (Demo Mode)</p>
        </Card>
      </div>

      {/* Route Stops Checklist */}
      <Card>
        <CardHeader
          title="Route 01 Morning Pickup Schedule & Stop Checklist"
          subtitle="Solapur transit corridor to MIT Vishwaprayag University Campus (Sample Schedule)"
        />
        <CardContent>
          <div className="space-y-3">
            {assignedBus.stops?.map((s, idx) => {
              const isCampus = s.name.includes('Campus');
              const isApproaching = s.name === assignedBus.nextStop;

              return (
                <div
                  key={s.id || idx}
                  className={`flex items-center justify-between p-3.5 rounded-xl border ${
                    isApproaching
                      ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-300 dark:border-blue-800'
                      : isCampus
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                      : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        idx < 4
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                          : isApproaching
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div>
                      <h5 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">{s.name}</h5>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">Scheduled: {s.scheduledTime}</p>
                    </div>
                  </div>

                  <div>
                    <Badge
                      variant={
                        idx < 4
                          ? 'success'
                          : isApproaching
                          ? 'primary'
                          : 'default'
                      }
                    >
                      {idx < 4 ? 'Completed' : isApproaching ? 'Approaching' : 'Scheduled'}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

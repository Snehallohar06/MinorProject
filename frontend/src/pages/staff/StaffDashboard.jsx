import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { MapPin, ScanFace, FileSpreadsheet, Bus, Loader2 } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function StaffDashboard() {
  const { currentUser } = useAuth();
  const [assignedBus, setAssignedBus] = useState(null);
  const [assignedStudents, setAssignedStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStaffData = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = localStorage.getItem('visiontrack_token');
        const headers = {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };

        // Fetch all buses
        const busRes = await fetch(`${API_BASE}/buses`, { headers });
        if (!busRes.ok) throw new Error(`Failed to fetch buses (${busRes.status})`);
        const busJson = await busRes.json();
        const allBuses = busJson.data?.buses || busJson.data || busJson.buses || [];

        // Determine assigned bus: prefer currentUser.assignedBus, fall back to first bus
        let selectedBus = null;
        if (currentUser?.assignedBus) {
          selectedBus = allBuses.find(
            b => (b.id === currentUser.assignedBus || b._id === currentUser.assignedBus)
          );
        }
        if (!selectedBus && allBuses.length > 0) {
          selectedBus = allBuses[0];
        }

        setAssignedBus(selectedBus);

        // Fetch students assigned to this bus
        if (selectedBus) {
          const busId = selectedBus.id || selectedBus._id;
          const studentRes = await fetch(`${API_BASE}/students?busId=${busId}`, { headers });
          if (studentRes.ok) {
            const studentJson = await studentRes.json();
            const students = studentJson.data?.students || studentJson.data || studentJson.students || [];
            setAssignedStudents(Array.isArray(students) ? students : []);
          }
        }
      } catch (err) {
        console.error('StaffDashboard fetch error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStaffData();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 animate-spin" />
          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Loading staff dashboard…</p>
        </div>
      </div>
    );
  }

  if (error || !assignedBus) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-2">
          <p className="text-sm text-rose-600 dark:text-rose-400 font-semibold">Failed to load dashboard</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{error || 'No bus assignment found.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <Card className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 overflow-hidden">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Badge variant="primary" dot>On Duty</Badge>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              Morning Campus Transit • Shift #101
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Transport Staff &amp; Driver Console
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Assigned Vehicle:{' '}
            <strong className="text-slate-800 dark:text-white">
              {assignedBus.id || assignedBus._id} ({assignedBus.vehicleNumber})
            </strong>{' '}
            — {assignedBus.routeName}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <NavLink to="/attendance">
            <Button variant="primary" icon={ScanFace}>
              Doorway Scanner
            </Button>
          </NavLink>
          <NavLink to="/manifest">
            <Button variant="secondary" icon={FileSpreadsheet}>
              Passenger Manifest
            </Button>
          </NavLink>
          <NavLink to="/tracking">
            <Button variant="secondary" icon={MapPin}>
              Live Route
            </Button>
          </NavLink>
        </div>
      </Card>

      {/* Telemetry Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card hover className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Current Occupancy
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {assignedBus.currentOccupancy}
            </h3>
            <span className="text-sm text-slate-500 dark:text-slate-400">/ {assignedBus.capacity} seats</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-white/[0.08] h-2 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-600 to-teal-500 h-full rounded-full transition-all shadow-[0_0_12px_rgba(5,150,105,0.7)]"
              style={{ width: `${(assignedBus.currentOccupancy / assignedBus.capacity) * 100}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-2 font-medium">
            {assignedStudents.length} students assigned to this route
          </p>
        </Card>

        <Card hover className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Next Scheduled Stop
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-300 font-mono">
              {assignedBus.etaNextStop}
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 font-semibold truncate">
            {assignedBus.nextStop}
          </p>
        </Card>

        <Card hover className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Vehicle Speed &amp; Fuel
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <h3 className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
              {assignedBus.speed}
            </h3>
            <span className="text-sm text-slate-500 dark:text-slate-400">km/h</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
            Fuel: {assignedBus.fuelLevel}% • GPS: Active
          </p>
        </Card>
      </div>

      {/* Route Stops Checklist */}
      <Card>
        <CardHeader
          title={`${assignedBus.routeNumber || 'Route'} Morning Pickup Schedule & Stop Checklist`}
          subtitle="Solapur transit corridor to MIT Vishwaprayag University Campus"
          icon={Bus}
        />
        <CardContent>
          <div className="space-y-3">
            {(assignedBus.stops || []).map((s, idx) => {
              const isCampus = s.name.includes('Campus');
              const isApproaching = s.name === assignedBus.nextStop;

              return (
                <div
                  key={s.id || idx}
                  className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                    isApproaching
                      ? 'bg-emerald-50/70 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-400/40'
                      : isCampus
                      ? 'bg-emerald-50/50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-400/30'
                      : 'bg-slate-50/50 dark:bg-white/[0.03] border-slate-100 dark:border-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        idx < 4
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : isApproaching
                          ? 'bg-emerald-600 text-white shadow-[0_0_12px_rgba(5,150,105,0.6)]'
                          : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div>
                      <h5 className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                        {s.name}
                      </h5>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-mono font-medium">
                        Scheduled: {s.scheduledTime}
                      </p>
                    </div>
                  </div>

                  <Badge
                    variant={idx < 4 ? 'success' : isApproaching ? 'primary' : 'default'}
                    dot={isApproaching}
                  >
                    {idx < 4 ? 'Completed' : isApproaching ? 'Approaching' : 'Scheduled'}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

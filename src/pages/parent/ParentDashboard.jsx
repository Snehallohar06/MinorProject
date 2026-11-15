import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  ShieldCheck,
  MapPin,
  Clock,
  Phone,
  Bus,
  CheckCircle2,
  Calendar,
  AlertCircle,
  ScanFace,
  GraduationCap
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';

export function ParentDashboard() {
  const { students, buses, boardingRecords } = useTransport();

  const wardStudent = students.find(s => s.id === 'MITVPU-2024-CSE-042') || students[0];
  const assignedBus = buses.find(b => b.id === wardStudent.assignedBus) || buses[0];

  const wardRecords = boardingRecords.filter(r => r.studentId === wardStudent.id);

  return (
    <div className="space-y-6">
      {/* Student Transit Status Hero Card */}
      <div className="bg-gradient-to-br from-white to-blue-50/50 rounded-2xl border border-blue-100 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/70">
          <div className="flex items-center gap-4">
            <img
              src={wardStudent.avatar}
              alt={wardStudent.name}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-500/20 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">{wardStudent.name}</h2>
                <Badge variant={wardStudent.currentTripStatus === 'Boarded' ? 'success' : 'primary'}>
                  {wardStudent.currentTripStatus === 'Boarded' ? 'On University Bus' : wardStudent.currentTripStatus}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {wardStudent.course} • <span className="font-semibold text-slate-700">{wardStudent.semester} ({wardStudent.academicYear})</span>
              </p>
              <p className="text-[11px] font-mono text-blue-600 mt-0.5">
                University ID: {wardStudent.id}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <NavLink to="/tracking" className="flex-1 sm:flex-initial">
              <Button variant="primary" icon={MapPin} className="w-full">
                Track Bus Live
              </Button>
            </NavLink>
          </div>
        </div>

        {/* Boarding status timeline */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5">
          <div className="p-3.5 bg-white rounded-xl border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Morning Boarding</p>
            <div className="flex items-center gap-2 mt-1">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              <span className="text-base font-bold text-slate-900">
                {wardStudent.lastBoardingTime !== '—' ? wardStudent.lastBoardingTime : wardStudent.scheduledTime}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Verified at {wardStudent.pickupStop} ({wardStudent.assignedBus})
            </p>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Campus Arrival ETA</p>
            <div className="flex items-center gap-2 mt-1">
              <Clock className="w-5 h-5 text-blue-500" />
              <span className="text-base font-bold text-slate-900 font-mono">08:10 AM</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">MIT-VPU Campus Terminal • On Schedule</p>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Assigned Driver</p>
            <div className="flex items-center gap-2 mt-1">
              <Phone className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-semibold text-slate-800">{assignedBus.driverName}</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 font-mono">{assignedBus.driverPhone}</p>
          </div>
        </div>
      </div>

      {/* Transit Logs & Monthly History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Recent Boarding & Campus Drop-Off History"
              subtitle="Tamper-proof biometric scan events for your enrolled ward"
            />
            <div className="p-5 space-y-3.5">
              {wardRecords.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">No recent records found.</p>
              ) : (
                wardRecords.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50/60 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                        <ScanFace className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-semibold text-slate-900">
                          {log.eventType} Verified at {log.stopName}
                        </p>
                        <p className="text-[11px] text-slate-500">{log.method} • {log.busId}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-semibold text-slate-800">{log.timestamp}</span>
                      <p className="text-[10px] text-slate-400">{log.date}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        <div>
          <Card className="p-5 space-y-4">
            <h4 className="text-sm font-bold text-slate-900">University Safety & Support</h4>
            <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 text-xs text-blue-900 space-y-2">
              <p className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" /> Biometric Identity Verification
              </p>
              <p className="text-blue-700 leading-relaxed">
                Parents receive automated notifications the instant your ward boards or departs the university transport vehicle.
              </p>
            </div>
            <div className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100">
              <p>• MIT-VPU Transport Office: +91 (0217) 2744-800</p>
              <p>• Campus Emergency Dispatch: Ext. 108</p>
              <p>• Vehicle: {assignedBus.vehicleNumber} ({assignedBus.routeNumber})</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

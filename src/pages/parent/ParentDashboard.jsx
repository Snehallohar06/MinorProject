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
  ScanFace
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { MOCK_BUSES } from '../../data/mockData';

export function ParentDashboard() {
  const childBus = MOCK_BUSES[0];

  return (
    <div className="space-y-6">
      {/* Student Transit Status Hero Card */}
      <div className="bg-gradient-to-br from-white to-blue-50/50 rounded-2xl border border-blue-100 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/70">
          <div className="flex items-center gap-4">
            <img
              src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80"
              alt="Child"
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-500/20 shadow-md"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">Leo Jenkins</h2>
                <Badge variant="success">Currently on Bus</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Grade 8-B • Student ID: <span className="font-mono font-semibold text-slate-700">VT-2026-081</span>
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
              <span className="text-base font-bold text-slate-900">07:42 AM</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Verified via Face Recognition (Bus 01)</p>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Estimated School Arrival</p>
            <div className="flex items-center gap-2 mt-1">
              <Clock className="w-5 h-5 text-blue-500" />
              <span className="text-base font-bold text-slate-900">08:15 AM</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1">Traffic is normal • ~15 mins remaining</p>
          </div>

          <div className="p-3.5 bg-white rounded-xl border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Driver Contact</p>
            <div className="flex items-center gap-2 mt-1">
              <Phone className="w-4 h-4 text-slate-400" />
              <span className="text-sm font-semibold text-slate-800">{childBus.driverName}</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 font-mono">{childBus.driverPhone}</p>
          </div>
        </div>
      </div>

      {/* Transit Logs & Monthly History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Recent Boarding & Drop-off History"
              subtitle="Tamper-proof biometric scan events"
            />
            <div className="p-5 space-y-4">
              {[
                { date: 'Today, Nov 15', action: 'Boarded Bus (Morning)', time: '07:42 AM', method: 'Face ID', stop: 'Oakwood Heights Stop' },
                { date: 'Yesterday, Nov 14', action: 'Departed Bus (Afternoon)', time: '03:45 PM', method: 'Face ID', stop: 'Oakwood Heights Stop' },
                { date: 'Yesterday, Nov 14', action: 'Boarded Bus (Morning)', time: '07:41 AM', method: 'Face ID', stop: 'Oakwood Heights Stop' },
                { date: 'Wednesday, Nov 13', action: 'Departed Bus (Afternoon)', time: '03:50 PM', method: 'Fingerprint Fallback', stop: 'Oakwood Heights Stop' },
              ].map((log, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50/60 border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                      <ScanFace className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-900">{log.action}</p>
                      <p className="text-[11px] text-slate-500">{log.stop} • {log.method}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-semibold text-slate-800">{log.time}</span>
                    <p className="text-[10px] text-slate-400">{log.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div>
          <Card className="p-5 space-y-4">
            <h4 className="text-sm font-bold text-slate-900">Safety Verification Notice</h4>
            <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 text-xs text-blue-900 space-y-2">
              <p className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" /> AI Face Recognition Protection
              </p>
              <p className="text-blue-700 leading-relaxed">
                Parents receive automated push alerts the exact moment your child boards or steps off the school bus.
              </p>
            </div>
            <div className="text-xs text-slate-500 space-y-1">
              <p>• Emergency Dispatch: +1 (555) 911-0088</p>
              <p>• School Transport Office: Ext. 402</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

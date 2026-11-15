import React from 'react';
import { Settings, Shield, Bell, Camera, Cpu, Save, Info } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export function SystemSettings() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
            MIT Vishwaprayag University System Preferences
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
          System Settings & Prototype Configuration
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Configure simulated face recognition thresholds, GPS telemetry intervals, and prototype notification policies.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Vision AI & Edge Biometric Verification (Simulation Parameters)"
          subtitle="Adjust doorway camera model inference thresholds for demonstration purposes"
        />
        <CardContent className="space-y-4 text-xs sm:text-sm">
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <div>
              <p className="font-semibold text-slate-900">Minimum Face Recognition Confidence</p>
              <p className="text-xs text-slate-500">Fall back to fingerprint or manual verify if simulated model confidence is below this rating</p>
            </div>
            <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">92.0%</span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <div>
              <p className="font-semibold text-slate-900">GPS Ping Broadcast Frequency</p>
              <p className="text-xs text-slate-500">Simulated vehicle location broadcast frequency for prototype demo map</p>
            </div>
            <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-lg">1.0 sec</span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <div>
              <p className="font-semibold text-slate-900">Duplicate Trip Boarding Prevention</p>
              <p className="text-xs text-slate-500">Enforce single active boarding state per student for the active morning/evening trip</p>
            </div>
            <Badge variant="success">Active (Simulation Mode)</Badge>
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-semibold text-slate-900">Parent / Guardian Transit Push Notifications</p>
              <p className="text-xs text-slate-500">Simulate automated push notification when student boards or departs vehicle in prototype</p>
            </div>
            <Badge variant="success">Simulated (Active)</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader
          title="Official University Route Timetable Settings"
          subtitle="MIT-VPU Solapur transit corridor schedules"
        />
        <CardContent className="space-y-3 text-xs sm:text-sm">
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Timetable schedule data currently configured applies from <strong>24 August 2026 to 12 September 2026</strong>. Administrators may modify stop timings individually in the Bus Management module.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

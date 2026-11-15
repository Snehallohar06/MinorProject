import React from 'react';
import { Settings, Shield, Bell, Camera, Cpu, Save } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export function SystemSettings() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">System Settings & AI Parameters</h2>
        <p className="text-xs sm:text-sm text-slate-500">Configure face recognition thresholds, GPS sync interval, and parent alerts.</p>
      </div>

      <Card>
        <CardHeader title="Vision & Biometric Verification" subtitle="Adjust edge model inference thresholds" />
        <CardContent className="space-y-4 text-xs sm:text-sm">
          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <div>
              <p className="font-semibold text-slate-900">Minimum Face Recognition Confidence</p>
              <p className="text-xs text-slate-500">Fall back to fingerprint if model confidence is below this rating</p>
            </div>
            <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">92.0%</span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-slate-100">
            <div>
              <p className="font-semibold text-slate-900">GPS Ping Frequency</p>
              <p className="text-xs text-slate-500">Vehicle location broadcast frequency to the central cloud</p>
            </div>
            <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-lg">1.0 sec</span>
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-semibold text-slate-900">Instant Parent SMS Notifications</p>
              <p className="text-xs text-slate-500">Send immediate push SMS when boarding/departing status changes</p>
            </div>
            <Badge variant="success">Enabled</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

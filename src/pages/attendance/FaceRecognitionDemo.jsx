import React, { useState } from 'react';
import {
  ScanFace,
  Fingerprint,
  CheckCircle,
  AlertCircle,
  Camera,
  RefreshCw,
  Clock,
  ShieldCheck,
  UserCheck,
  Sparkles
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { MOCK_RECENT_LOGS } from '../../data/mockData';

export function FaceRecognitionDemo() {
  const [isScanning, setIsScanning] = useState(false);
  const [activeMode, setActiveMode] = useState('face'); // 'face' or 'fingerprint'
  const [verifiedStudent, setVerifiedStudent] = useState({
    name: 'Leo Jenkins',
    studentId: 'VT-2026-081',
    confidence: '99.4%',
    matchTime: '0.18s',
    bus: 'BUS-01 (Route 4A)',
    status: 'Boarded Successfully',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
    parentContact: '+1 (555) 321-7654',
  });

  const [logs, setLogs] = useState(MOCK_RECENT_LOGS);

  const simulateScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const newLog = {
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        student: activeMode === 'face' ? 'Leo Jenkins' : 'Maya Thorne',
        studentId: activeMode === 'face' ? 'VT-2026-081' : 'VT-2026-103',
        bus: 'BUS-01',
        type: 'Boarding',
        method: activeMode === 'face' ? 'Face Recognition' : 'Fingerprint (Fallback)',
        confidence: activeMode === 'face' ? '99.6%' : '99.9%',
        time: new Date().toLocaleTimeString(),
        status: 'Success'
      };
      setLogs([newLog, ...logs]);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Vision-Based Face Recognition & Biometric Terminal
        </h2>
        <p className="text-xs sm:text-sm text-slate-500">
          Simulated high-speed edge camera recognition terminal mounted at school bus entry doors.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Camera Feed Simulator */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="overflow-hidden border-slate-800 bg-slate-950 text-white relative">
            <div className="relative aspect-video sm:h-96 w-full bg-slate-900 flex items-center justify-center overflow-hidden">
              {/* Simulated camera background */}
              <img
                src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=800&auto=format&fit=crop&q=80"
                alt="Camera Subject"
                className={`w-full h-full object-cover opacity-70 transition-transform duration-500 ${
                  isScanning ? 'scale-105 filter brightness-110' : ''
                }`}
              />

              {/* Bounding Box HUD */}
              <div className="absolute inset-8 sm:inset-16 border-2 border-dashed border-blue-400/80 rounded-2xl pointer-events-none flex flex-col justify-between p-3 animate-pulse">
                <div className="flex justify-between items-center text-[10px] sm:text-xs font-mono text-blue-300 bg-black/60 px-2 py-0.5 rounded backdrop-blur self-start">
                  <span>AI EDGE DETECTOR: TRACKING [FACE_01]</span>
                </div>
                <div className="flex justify-between items-center text-[10px] sm:text-xs font-mono text-emerald-400 bg-black/60 px-2 py-0.5 rounded backdrop-blur self-end">
                  <span>CONFIDENCE: {verifiedStudent.confidence}</span>
                </div>
              </div>

              {/* Scanning horizontal laser bar */}
              {isScanning && (
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#22d3ee] animate-bounce top-1/2" />
              )}

              {/* Status Header Overlay */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur border border-slate-700 text-slate-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  CAM-01 [BUS DOOR ENTRY]
                </span>
                <span className="font-mono text-slate-300 bg-black/70 px-2.5 py-1 rounded-lg border border-slate-700">
                  30 FPS • 1080p
                </span>
              </div>
            </div>

            {/* Terminal Control bar */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveMode('face')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    activeMode === 'face'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <ScanFace className="w-4 h-4" /> Face Recognition
                </button>
                <button
                  onClick={() => setActiveMode('fingerprint')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    activeMode === 'fingerprint'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Fingerprint className="w-4 h-4" /> Fallback Fingerprint
                </button>
              </div>

              <Button
                variant={activeMode === 'face' ? 'primary' : 'secondary'}
                size="sm"
                onClick={simulateScan}
                disabled={isScanning}
                icon={RefreshCw}
                className={isScanning ? 'animate-spin' : ''}
              >
                {isScanning ? 'Analyzing Biometrics...' : 'Trigger Scan Demo'}
              </Button>
            </div>
          </Card>
        </div>

        {/* Right: Verification Match Card */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="p-5 border-blue-200 bg-gradient-to-b from-blue-50/40 to-white">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-blue-600" /> Biometric Identity Match
              </span>
              <Badge variant="success">Verified & Logged</Badge>
            </div>

            <div className="flex items-center gap-4 mt-4">
              <img
                src={verifiedStudent.avatar}
                alt={verifiedStudent.name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-500 shadow-md"
              />
              <div>
                <h3 className="text-lg font-bold text-slate-900">{verifiedStudent.name}</h3>
                <p className="text-xs text-slate-500">ID: {verifiedStudent.studentId}</p>
                <p className="text-xs font-semibold text-blue-600 mt-0.5">{verifiedStudent.bus}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-slate-100 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Match Confidence</span>
                <span className="font-mono text-emerald-600 font-bold text-sm">{verifiedStudent.confidence}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Latency</span>
                <span className="font-mono text-slate-800 font-bold text-sm">{verifiedStudent.matchTime}</span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>SMS & App notification dispatched to parent: {verifiedStudent.parentContact}</span>
            </div>
          </Card>
        </div>
      </div>

      {/* Live Stream Boarding History */}
      <Card>
        <CardHeader
          title="Terminal Event Feed"
          subtitle="Real-time biometric boarding and departure transactions"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Log ID</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Vehicle</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4 sm:px-6 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80">
                  <td className="py-3 px-4 sm:px-6 font-mono text-xs text-slate-500">{log.id}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">{log.student}</td>
                  <td className="py-3 px-4 font-medium">{log.bus}</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5">
                      {log.method.includes('Face') ? (
                        <ScanFace className="w-3.5 h-3.5 text-blue-600" />
                      ) : (
                        <Fingerprint className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      <span>{log.method}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{log.time}</td>
                  <td className="py-3 px-4 sm:px-6 text-right">
                    <Badge variant="success">Verified</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

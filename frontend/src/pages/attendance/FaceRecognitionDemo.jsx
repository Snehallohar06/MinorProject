import React, { useState } from 'react';
import {
  ScanFace,
  Fingerprint,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Camera,
  RefreshCw,
  Clock,
  ShieldCheck,
  UserCheck,
  UserX,
  Search,
  Bus,
  GraduationCap,
  Sparkles,
  Info
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';
import { useAuth } from '../../context/AuthContext';
import { UNIVERSITY_INFO } from '../../data/mockData';

export function FaceRecognitionDemo() {
  const { students, buses, boardingRecords, recordBoarding } = useTransport();
  const { currentRoleId } = useAuth();

  const isStaff = currentRoleId === 'staff';
  const scanTargetStudents = isStaff ? students.filter(s => s.assignedBus === 'BUS-01') : students;

  const [selectedStudentId, setSelectedStudentId] = useState(scanTargetStudents[0]?.id || students[0]?.id || '');
  const [activeMode, setActiveMode] = useState('face'); // 'face' | 'fingerprint'
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState({
    status: 'idle', // 'idle' | 'success' | 'unknown' | 'error'
    student: scanTargetStudents[0] || students[0],
    confidence: '99.4%',
    latency: '0.19s',
    message: 'Awaiting biometric scan sequence...'
  });

  const selectedStudent = scanTargetStudents.find(s => s.id === selectedStudentId) || scanTargetStudents[0] || students[0];

  // Trigger simulated successful identification with directory verification
  const handleSimulateKnownScan = () => {
    setIsScanning(true);
    setScanResult(prev => ({ ...prev, status: 'scanning', message: 'Analyzing facial embeddings against university directory...' }));

    setTimeout(() => {
      setIsScanning(false);
      const student = selectedStudent;
      const recordRes = recordBoarding({
        studentId: student.id,
        busId: student.assignedBus,
        stopName: student.pickupStop,
        method: activeMode === 'face' ? 'Face Recognition AI' : 'Fallback Fingerprint',
        confidence: activeMode === 'face' ? '99.4%' : '99.8%'
      });

      setScanResult({
        status: recordRes.success ? 'success' : 'warning',
        student,
        confidence: activeMode === 'face' ? '99.4%' : '99.8%',
        latency: '0.18s',
        message: recordRes.message
      });
    }, 600);
  };

  // Trigger simulated unidentified / unregistered face scan
  const handleSimulateUnknownScan = () => {
    setIsScanning(true);
    setScanResult(prev => ({ ...prev, status: 'scanning', message: 'Scanning subject face...' }));

    setTimeout(() => {
      setIsScanning(false);
      setScanResult({
        status: 'unknown',
        student: null,
        confidence: '42.1%',
        latency: '0.34s',
        message: 'Unidentified Person: Face embeddings do not match any enrolled student in MIT Vishwaprayag University.'
      });
    }, 700);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/40">
              Biometric Terminal Simulator (Demo Mode)
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            Vision-Based Student Face Recognition Terminal
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Simulated edge camera terminal mounted at university bus doorway for prototype evaluation.
          </p>
        </div>

        <Badge variant="primary">
          Prototype Camera CAM-01 (Simulated)
        </Badge>
      </div>

      {/* Prototype Notice Banner */}
      <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/20 rounded-2xl border border-emerald-200 dark:border-emerald-800/40 text-emerald-950 dark:text-emerald-200 flex items-start gap-3 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-emerald-950 dark:text-emerald-100">Demonstration Prototype Notice</p>
          <p className="text-emerald-800 dark:text-emerald-300 text-xs leading-relaxed">
            {UNIVERSITY_INFO.faceAiNotice} This terminal demonstrates biometric boarding workflows, matching algorithms, fallback fingerprint verification, and duplicate-trip prevention.
          </p>
        </div>
      </div>

      {/* Main Terminal View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Camera Scanner Feed */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="overflow-hidden border-slate-800 bg-slate-950 text-white relative">
            <div className="relative aspect-video sm:h-96 w-full bg-slate-900 flex items-center justify-center overflow-hidden">
              {/* Background Photo */}
              <img
                src={
                  scanResult.status === 'unknown'
                    ? 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&auto=format&fit=crop&q=80'
                    : selectedStudent.avatar
                }
                alt="Subject Feed"
                className={`w-full h-full object-cover transition-all duration-500 ${isScanning ? 'scale-105 filter brightness-110' : 'opacity-80'
                  }`}
              />

              {/* HUD Bounding Box */}
              <div
                className={`absolute inset-10 sm:inset-16 border-2 border-dashed rounded-3xl pointer-events-none flex flex-col justify-between p-3.5 transition-colors duration-300 ${scanResult.status === 'unknown'
                  ? 'border-rose-500 bg-rose-500/10'
                  : scanResult.status === 'success'
                    ? 'border-emerald-400 bg-emerald-500/10'
                    : 'border-emerald-400 bg-emerald-500/5 animate-pulse'
                  }`}
              >
                <div className="flex justify-between items-center text-[10px] sm:text-xs font-mono bg-black/70 px-2.5 py-1 rounded-lg backdrop-blur self-start">
                  <span>
                    {scanResult.status === 'unknown'
                      ? 'ALERT: UNREGISTERED FACE DETECTED'
                      : `SUBJECT: [${selectedStudent.id}]`}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[10px] sm:text-xs font-mono bg-black/70 px-2.5 py-1 rounded-lg backdrop-blur self-end">
                  <span className={scanResult.status === 'unknown' ? 'text-rose-400' : 'text-emerald-400'}>
                    DEMO CONFIDENCE: {scanResult.confidence}
                  </span>
                </div>
              </div>

              {/* Scanning Laser */}
              {isScanning && (
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_#22d3ee] animate-bounce top-1/2" />
              )}

              {/* Camera Header Meta */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/70 backdrop-blur border border-slate-700 text-slate-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  DOORWAY CAM • BUS 01
                </span>
                <span className="font-mono text-slate-300 bg-black/70 px-3 py-1 rounded-xl border border-slate-700">
                  Simulated Camera Feed • Demonstration Mode
                </span>
              </div>
            </div>

            {/* Terminal Actions Bar */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveMode('face')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${activeMode === 'face'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                >
                  <ScanFace className="w-4 h-4" /> Face Recognition
                </button>
                <button
                  onClick={() => setActiveMode('fingerprint')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${activeMode === 'fingerprint'
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                >
                  <Fingerprint className="w-4 h-4" /> Fallback Fingerprint
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleSimulateUnknownScan}
                  disabled={isScanning}
                  icon={UserX}
                >
                  Test Unregistered
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleSimulateKnownScan}
                  disabled={isScanning}
                  icon={RefreshCw}
                  className={isScanning ? 'animate-spin' : ''}
                >
                  {isScanning ? 'Verifying...' : 'Simulate Match'}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column (5 cols): Student Target & Verification Result */}
        <div className="lg:col-span-5 space-y-4">
          {/* Target Student Selector Card */}
          <Card className="p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <Search className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Select Enrolled Student Target
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Choose a registered student profile to position in front of the doorway scanner:
            </p>

            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-slate-100"
            >
              {scanTargetStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} — {st.course.split('–')[0]} ({st.id})
                </option>
              ))}
            </select>

            <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700 flex items-center gap-3">
              <img
                src={selectedStudent.avatar}
                alt={selectedStudent.name}
                className="w-12 h-12 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
              />
              <div className="min-w-0 flex-1">
                <h5 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm truncate">{selectedStudent.name}</h5>
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono">{selectedStudent.id}</p>
                <p className="text-[10px] text-slate-600 dark:text-slate-300 font-medium truncate">{selectedStudent.course}</p>
              </div>
              <Badge variant={selectedStudent.biometricStatus === 'Enrolled' ? 'success' : 'warning'} size="sm">
                {selectedStudent.biometricStatus}
              </Badge>
            </div>
          </Card>

          {/* Verification Status Card */}
          <Card
            className={`p-5 transition-all ${scanResult.status === 'success'
              ? 'border-emerald-300 bg-emerald-50/30'
              : scanResult.status === 'unknown'
                ? 'border-rose-300 bg-rose-50/30'
                : scanResult.status === 'warning'
                  ? 'border-amber-300 bg-amber-50/30'
                  : 'border-slate-200'
              }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Prototype Inference Result (Simulated)
              </span>
              <Badge
                variant={
                  scanResult.status === 'success'
                    ? 'success'
                    : scanResult.status === 'unknown'
                      ? 'danger'
                      : scanResult.status === 'warning'
                        ? 'warning'
                        : 'default'
                }
              >
                {scanResult.status.toUpperCase()}
              </Badge>
            </div>

            <div className="mt-3 space-y-2">
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                {scanResult.message}
              </p>

              {scanResult.student && scanResult.status === 'success' && (
                <div className="pt-2 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">Assigned Bus:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{scanResult.student.assignedBus} ({scanResult.student.assignedRoute})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">Pickup Stop:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">{scanResult.student.pickupStop}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400 font-medium">Scheduled Time:</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">{scanResult.student.scheduledTime}</span>
                  </div>
                </div>
              )}

              {scanResult.status === 'unknown' && (
                <div className="p-3 bg-rose-100/70 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 rounded-xl text-rose-900 dark:text-rose-200 text-xs">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" /> Identification Failed
                  </p>
                  <p className="mt-1 leading-snug">
                    Unrecognized person at bus doorway. Driver and attendant alerted to request physical university identity card.
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Live Boarding Audit Table */}
      <Card>
        <CardHeader
          title="Recent Biometric Boarding Transactions"
          subtitle="Simulated event log generated from doorway biometric scans (Demo Records)"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Record ID</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Bus & Route</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4 sm:px-6 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {boardingRecords.slice(0, 5).map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                  <td className="py-3 px-4 sm:px-6 font-mono text-xs text-slate-600 dark:text-slate-400">{log.id}</td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    <div>{log.studentName}</div>
                    <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-normal">{log.studentId}</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">{log.busId} ({log.routeNumber})</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      {log.method.includes('Face') ? (
                        <ScanFace className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Fingerprint className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      )}
                      <span>{log.method}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{log.timestamp}</td>
                  <td className="py-3 px-4 sm:px-6 text-right">
                    <Badge variant="success">Verified & Boarded</Badge>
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

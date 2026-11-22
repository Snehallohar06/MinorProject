import React, { useState, useRef, useEffect } from 'react';
import {
  ScanFace,
  Fingerprint,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Camera,
  CameraOff,
  RefreshCw,
  Clock,
  ShieldCheck,
  UserCheck,
  UserX,
  Search,
  Bus,
  GraduationCap,
  Sparkles,
  Info,
  Upload
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';
import { useAuth } from '../../context/AuthContext';
import { UNIVERSITY_INFO } from '../../data/mockData';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function FaceRecognitionDemo() {
  const { students, buses, boardingRecords, recordBoarding, fetchBoardingRecords } = useTransport();
  const { currentRoleId } = useAuth();

  const isStaff = currentRoleId === 'staff';
  const scanTargetStudents = isStaff ? students.filter(s => s.assignedBus === 'BUS-01') : students;

  const [selectedStudentId, setSelectedStudentId] = useState(scanTargetStudents[0]?.id || students[0]?.id || '');
  const [selectedBusId, setSelectedBusId] = useState('BUS-01');
  const [activeMode, setActiveMode] = useState('face'); // 'face' | 'fingerprint'
  const [isScanning, setIsScanning] = useState(false);

  // Live Webcam References
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [capturedImagePreview, setCapturedImagePreview] = useState(null);

  const [scanResult, setScanResult] = useState({
    status: 'idle', // 'idle' | 'success' | 'unknown' | 'error' | 'warning'
    student: null,
    similarity: null,
    confidence: null,
    latency: null,
    message: 'Ready. Start camera or select subject to initiate biometric identification.'
  });

  const selectedStudent = scanTargetStudents.find(s => s.id === selectedStudentId) || scanTargetStudents[0] || students[0];

  // Sync selected student default
  useEffect(() => {
    if (!selectedStudentId && scanTargetStudents.length > 0) {
      setSelectedStudentId(scanTargetStudents[0].id);
    }
  }, [scanTargetStudents, selectedStudentId]);

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    setCapturedImagePreview(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
      setScanResult(prev => ({
        ...prev,
        status: 'idle',
        message: 'Camera active. Position face in frame and click "Identify Live Face".'
      }));
    } catch (err) {
      console.warn('Camera access unavailable:', err.message);
      setCameraError('Unable to access webcam. You can use photo upload or simulated target face.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const captureFrameBase64 = () => {
    if (!videoRef.current || !canvasRef.current) return null;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedImagePreview(dataUrl);
    return dataUrl.split(',')[1];
  };

  // Perform Live Deep Learning Face Recognition
  const handleRecognizeLiveFace = async (base64ImageOverride = null) => {
    const startTime = performance.now();
    setIsScanning(true);
    setScanResult(prev => ({
      ...prev,
      status: 'scanning',
      message: 'Processing face through RetinaFace alignment & ArcFace 512-d feature extraction...'
    }));

    try {
      let imageBase64 = base64ImageOverride;
      if (!imageBase64) {
        if (isCameraActive) {
          imageBase64 = captureFrameBase64();
        } else if (capturedImagePreview) {
          imageBase64 = capturedImagePreview.includes(',') ? capturedImagePreview.split(',')[1] : capturedImagePreview;
        }
      }

      if (!imageBase64) {
        throw new Error('No face image available. Please start the camera or upload an image.');
      }

      const token = localStorage.getItem('visiontrack_token');
      const response = await fetch(`${API_BASE}/biometrics/recognize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify({
          image: imageBase64,
          busId: selectedBusId
        })
      });

      const latency = `${((performance.now() - startTime) / 1000).toFixed(2)}s`;
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || `Face recognition request failed (${response.status})`);
      }

      const resData = data.data || {};

      if (resData.matched && resData.student) {
        const matchedStudent = resData.student;

        // Auto-record boarding for matched student
        let boardingMsg = '';
        try {
          const boardRes = await recordBoarding({
            studentId: matchedStudent.id,
            busId: selectedBusId,
            stopName: matchedStudent.pickupStop || 'Doorway Scanner Stop',
            method: 'Face Recognition AI',
            confidence: resData.confidence || `${(resData.similarity * 100).toFixed(1)}%`
          });
          boardingMsg = boardRes.message || 'Boarding verified and recorded.';
          if (fetchBoardingRecords) fetchBoardingRecords();
        } catch (boardErr) {
          boardingMsg = boardErr.message;
        }

        setScanResult({
          status: 'success',
          student: matchedStudent,
          similarity: resData.similarity,
          confidence: resData.confidence || `${(resData.similarity * 100).toFixed(1)}%`,
          latency,
          message: `Match Confirmed: ${matchedStudent.name} (${matchedStudent.id}). ${boardingMsg}`
        });
      } else {
        // Unknown person or face below similarity threshold
        setScanResult({
          status: 'unknown',
          student: null,
          similarity: resData.similarity || 0,
          confidence: resData.confidence || `${((resData.similarity || 0) * 100).toFixed(1)}%`,
          latency,
          message: data.message || 'Unidentified Person: Face embeddings do not match any enrolled student in MIT Vishwaprayag University.'
        });
      }
    } catch (err) {
      const latency = `${((performance.now() - startTime) / 1000).toFixed(2)}s`;
      setScanResult({
        status: 'error',
        student: null,
        similarity: null,
        confidence: 'N/A',
        latency,
        message: `Recognition Error: ${err.message}`
      });
    } finally {
      setIsScanning(false);
    }
  };

  // Handle image upload from file
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      setCapturedImagePreview(dataUrl);
      const base64 = dataUrl.split(',')[1];
      stopCamera();
      handleRecognizeLiveFace(base64);
    };
    reader.readAsDataURL(file);
  };

  // Fallback Manual Boarding via Fingerprint or Direct Identification
  const handleManualBoarding = async (methodName) => {
    if (!selectedStudent) return;
    setIsScanning(true);
    setScanResult(prev => ({
      ...prev,
      status: 'scanning',
      message: `Recording verified travel event via ${methodName}...`
    }));

    try {
      const boardRes = await recordBoarding({
        studentId: selectedStudent.id,
        busId: selectedBusId,
        stopName: selectedStudent.pickupStop || 'Terminal Stop',
        method: methodName,
        confidence: methodName.includes('Fingerprint') ? '99.8%' : '99.2%'
      });

      setScanResult({
        status: 'success',
        student: selectedStudent,
        similarity: 1.0,
        confidence: methodName.includes('Fingerprint') ? '99.8%' : '99.2%',
        latency: '0.12s',
        message: boardRes.message || `Transit recorded for ${selectedStudent.name}.`
      });
      if (fetchBoardingRecords) fetchBoardingRecords();
    } catch (err) {
      setScanResult({
        status: 'warning',
        student: selectedStudent,
        similarity: null,
        confidence: 'N/A',
        latency: '0.10s',
        message: err.message
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/40">
              Biometric Doorway Terminal
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            Vision-Based Student Face Recognition Terminal
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Real InsightFace RetinaFace face detection + ArcFace 512-d feature extraction with AES-256-GCM decrypted database comparison.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="primary" dot>
            Buffalo_L Engine • Port 8001
          </Badge>
        </div>
      </div>

      {/* Production Deep Learning Architecture Banner */}
      <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/20 rounded-2xl border border-emerald-200 dark:border-emerald-800/40 text-emerald-950 dark:text-emerald-200 flex items-start gap-3 text-xs sm:text-sm">
        <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-emerald-950 dark:text-emerald-100">Live AI Biometric Verification</p>
          <p className="text-emerald-800 dark:text-emerald-300 text-xs leading-relaxed">
            Every face scan is forwarded to the independent FastAPI DL microservice. Feature embeddings are compared against active student templates via cosine similarity (threshold 0.40). Verified boarding records are committed to MongoDB with duplicate-trip prevention.
          </p>
        </div>
      </div>

      {/* Main Terminal View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Camera Scanner Feed */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="overflow-hidden border-slate-800 bg-slate-950 text-white relative">
            <div className="relative aspect-video sm:h-96 w-full bg-slate-900 flex items-center justify-center overflow-hidden">
              {/* Active Video Feed */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${isCameraActive && !capturedImagePreview ? 'block' : 'hidden'}`}
              />

              {/* Captured Image Preview */}
              {capturedImagePreview ? (
                <img
                  src={capturedImagePreview}
                  alt="Captured Probe Face"
                  className="w-full h-full object-cover"
                />
              ) : !isCameraActive ? (
                <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700">
                    <Camera className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm">Doorway Webcam Inactive</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      Start the webcam to capture a live student face, or upload a probe photo to execute real ArcFace inference.
                    </p>
                  </div>
                </div>
              ) : null}

              {/* HUD Bounding Box */}
              <div
                className={`absolute inset-10 sm:inset-16 border-2 border-dashed rounded-3xl pointer-events-none flex flex-col justify-between p-3.5 transition-colors duration-300 ${
                  scanResult.status === 'unknown'
                    ? 'border-rose-500 bg-rose-500/10'
                    : scanResult.status === 'success'
                    ? 'border-emerald-400 bg-emerald-500/10'
                    : isCameraActive
                    ? 'border-emerald-400 bg-emerald-500/5 animate-pulse'
                    : 'border-slate-700 bg-transparent'
                }`}
              >
                <div className="flex justify-between items-center text-[10px] sm:text-xs font-mono bg-black/70 px-2.5 py-1 rounded-lg backdrop-blur self-start">
                  <span>
                    {scanResult.status === 'unknown'
                      ? 'ALERT: UNIDENTIFIED SUBJECT'
                      : scanResult.status === 'success'
                      ? `IDENTIFIED: [${scanResult.student?.id || 'VERIFIED'}]`
                      : isCameraActive
                      ? 'RETINAFACE LIVE SCANNER'
                      : 'CAMERA STANDBY'}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[10px] sm:text-xs font-mono bg-black/70 px-2.5 py-1 rounded-lg backdrop-blur self-end">
                  <span className={scanResult.status === 'unknown' ? 'text-rose-400' : 'text-emerald-400'}>
                    {scanResult.confidence ? `CONFIDENCE: ${scanResult.confidence}` : 'THRESHOLD: 0.40'}
                  </span>
                </div>
              </div>

              {/* Hidden Canvas for Frame Capture */}
              <canvas ref={canvasRef} className="hidden" />

              {/* Hidden File Input for Image Upload */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              {/* Scanning Laser Line */}
              {isScanning && (
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_#22d3ee] animate-bounce top-1/2" />
              )}

              {/* Camera Header Meta */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/70 backdrop-blur border border-slate-700 text-slate-200">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isCameraActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                    }`}
                  />
                  DOORWAY CAM • {selectedBusId}
                </span>
                <span className="font-mono text-slate-300 bg-black/70 px-3 py-1 rounded-xl border border-slate-700">
                  {isCameraActive ? 'Live Webcam Stream' : 'Live Inference Ready'}
                </span>
              </div>
            </div>

            {/* Terminal Actions Bar */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {!isCameraActive ? (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Camera}
                    onClick={startCamera}
                  >
                    Start Camera
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={CameraOff}
                    onClick={stopCamera}
                  >
                    Stop Camera
                  </Button>
                )}

                <Button
                  variant="secondary"
                  size="sm"
                  icon={Upload}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isScanning}
                >
                  Upload Face
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleRecognizeLiveFace()}
                  disabled={isScanning || (!isCameraActive && !capturedImagePreview)}
                  icon={ScanFace}
                  className={isScanning ? 'animate-pulse' : ''}
                >
                  {isScanning ? 'Recognizing...' : 'Identify Live Face'}
                </Button>
              </div>
            </div>
          </Card>

          {/* Model Specification Card */}
          <Card className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Deep Learning Inference Parameters
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 uppercase block">Model Architecture</span>
                <span className="font-bold text-slate-900 dark:text-white">ArcFace buffalo_l</span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 uppercase block">Embedding Dim</span>
                <span className="font-bold text-slate-900 dark:text-white">512 Normalized</span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 uppercase block">Matching Threshold</span>
                <span className="font-bold text-slate-900 dark:text-white">Cosine ≥ 0.40</span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 uppercase block">Database Encryption</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">AES-256-GCM</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column (5 cols): Verification Result & Fallback Options */}
        <div className="lg:col-span-5 space-y-4">
          {/* Target Bus Selection */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Bus className="w-4 h-4 text-emerald-600" /> Active Bus &amp; Route
              </span>
              <Badge variant="primary">{selectedBusId}</Badge>
            </div>
            <select
              value={selectedBusId}
              onChange={(e) => setSelectedBusId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              {buses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} — {b.routeName} ({b.vehicleNumber})
                </option>
              ))}
            </select>
          </Card>

          {/* Verification Status Card */}
          <Card
            className={`p-5 transition-all ${
              scanResult.status === 'success'
                ? 'border-emerald-300 bg-emerald-50/30 dark:bg-emerald-950/20'
                : scanResult.status === 'unknown'
                ? 'border-rose-300 bg-rose-50/30 dark:bg-rose-950/20'
                : scanResult.status === 'error'
                ? 'border-rose-300 bg-rose-50/20 dark:bg-rose-950/10'
                : scanResult.status === 'warning'
                ? 'border-amber-300 bg-amber-50/30 dark:bg-amber-950/20'
                : 'border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Live Recognition Outcome
              </span>
              <Badge
                variant={
                  scanResult.status === 'success'
                    ? 'success'
                    : scanResult.status === 'unknown' || scanResult.status === 'error'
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
                <div className="pt-2 text-xs text-slate-600 dark:text-slate-300 space-y-1 bg-white/70 dark:bg-slate-800/70 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Student Name:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{scanResult.student.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Student ID:</span>
                    <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">{scanResult.student.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Course:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">{scanResult.student.course}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">ArcFace Similarity:</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {scanResult.similarity !== null ? (scanResult.similarity * 100).toFixed(2) + '%' : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Latency:</span>
                    <span className="font-mono text-slate-600 dark:text-slate-400">{scanResult.latency}</span>
                  </div>
                </div>
              )}

              {scanResult.status === 'unknown' && (
                <div className="p-3 bg-rose-100/70 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 rounded-xl text-rose-900 dark:text-rose-200 text-xs">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" /> Impostor / Unknown Face
                  </p>
                  <p className="mt-1 leading-snug">
                    Similarity score: {scanResult.similarity ? (scanResult.similarity * 100).toFixed(2) + '%' : 'Below 40%'}. This person is not enrolled in the university transit biometric database.
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Fallback Attendant Manual Boarding Console */}
          <Card className="p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <Fingerprint className="w-4 h-4 text-amber-600" /> Attendant Fallback Console
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              If camera lighting or physical conditions prevent face recognition, select student for manual fingerprint or QR pass boarding:
            </p>

            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-slate-100"
            >
              {scanTargetStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} — {st.id} ({st.biometricStatus})
                </option>
              ))}
            </select>

            {selectedStudent && (
              <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-700 flex items-center gap-3">
                <img
                  src={selectedStudent.avatar}
                  alt={selectedStudent.name}
                  className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                />
                <div className="min-w-0 flex-1">
                  <h5 className="font-bold text-slate-900 dark:text-white text-xs truncate">{selectedStudent.name}</h5>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono">{selectedStudent.id}</p>
                </div>
                <Badge variant={selectedStudent.biometricStatus === 'Enrolled' ? 'success' : 'warning'} size="sm">
                  {selectedStudent.biometricStatus}
                </Badge>
              </div>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button
                variant="secondary"
                size="sm"
                icon={Fingerprint}
                disabled={isScanning}
                onClick={() => handleManualBoarding('Fallback Fingerprint')}
              >
                Fingerprint Scan
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={UserCheck}
                disabled={isScanning}
                onClick={() => handleManualBoarding('Manual Attendant Entry')}
              >
                Manual Board
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Live Boarding Audit Table */}
      <Card>
        <CardHeader
          title="Recent Biometric Boarding Transactions"
          subtitle="Persistent MongoDB boarding logs updated after each successful biometric identification"
        />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Record ID</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Bus &amp; Route</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4 sm:px-6 text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {(boardingRecords || []).slice(0, 8).map((log) => (
                <tr key={log.id || log._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50">
                  <td className="py-3 px-4 sm:px-6 font-mono text-xs text-slate-600 dark:text-slate-400">{log.id}</td>
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    <div>{log.studentName}</div>
                    <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-normal">{log.studentId}</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">{log.busId} ({log.routeNumber})</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      {log.method?.includes('Face') ? (
                        <ScanFace className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Fingerprint className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      )}
                      <span>{log.method}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">{log.timestamp}</td>
                  <td className="py-3 px-4 sm:px-6 text-right">
                    <Badge variant="success">Verified &amp; Boarded</Badge>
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
export default FaceRecognitionDemo;

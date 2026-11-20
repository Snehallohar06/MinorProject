import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ScanFace,
  Camera,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Trash2,
  ShieldCheck,
  User,
  Users,
  Search,
  ArrowLeft,
  Sliders,
  Sparkles,
  Link2,
  Unlink
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';
import { useAuth } from '../../context/AuthContext';

export function FaceEnrollment() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { students, updateStudent } = useTransport();
  const { currentUser } = useAuth();

  const preselectedStudentId = searchParams.get('student') || (students[0]?.id || '');
  const [selectedStudentId, setSelectedStudentId] = useState(preselectedStudentId);

  // Camera & Capture states
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [cameraError, setCameraError] = useState(null);

  // Action & Feedback states
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [statusType, setStatusType] = useState('info'); // 'success' | 'error' | 'warning' | 'info'
  const [biometricStats, setBiometricStats] = useState({
    totalStudents: students.length,
    totalEnrolled: students.filter(s => s.biometricStatus === 'Enrolled').length,
    totalPending: students.filter(s => s.biometricStatus !== 'Enrolled').length
  });

  // Parent Linking states
  const [parentSearchQuery, setParentSearchQuery] = useState('');
  const [parentSearchResults, setParentSearchResults] = useState([]);
  const [linkedParents, setLinkedParents] = useState([]);
  const [isLinkingParent, setIsLinkingParent] = useState(false);

  const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0];

  // Sync selectedStudentId when URL changes
  useEffect(() => {
    const fromUrl = searchParams.get('student');
    if (fromUrl && fromUrl !== selectedStudentId) {
      setSelectedStudentId(fromUrl);
    }
  }, [searchParams]);

  // Fetch biometric stats & linked parents when student changes
  useEffect(() => {
    fetchStats();
    if (selectedStudentId) {
      fetchLinkedParents(selectedStudentId);
    }
  }, [selectedStudentId]);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const getAuthToken = () => {
    return localStorage.getItem('visiontrack_token') || '';
  };

  const getHeaders = () => {
    const token = getAuthToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  };

  const fetchStats = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/biometrics/stats', { credentials: 'include', headers: getHeaders() });
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setBiometricStats(json.data);
        }
      }
    } catch {
      // Fallback to local transport count
      setBiometricStats({
        totalStudents: students.length,
        totalEnrolled: students.filter(s => s.biometricStatus === 'Enrolled').length,
        totalPending: students.filter(s => s.biometricStatus !== 'Enrolled').length
      });
    }
  };

  const fetchLinkedParents = async (studentId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/parents/linked/${studentId}`, {
        credentials: 'include',
        headers: getHeaders()
      });
      if (res.ok) {
        const json = await res.json();
        setLinkedParents(json.data?.parents || []);
      }
    } catch {
      setLinkedParents([]);
    }
  };

  // Start Camera Stream
  const startCamera = async () => {
    setCameraError(null);
    setCapturedImage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setIsCameraActive(true);
    } catch (err) {
      console.error('Camera access error:', err);
      setCameraError('Unable to access webcam. Please allow camera permissions in your browser.');
      setIsCameraActive(false);
    }
  };

  // Stop Camera Stream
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

  // Capture frame from video to canvas
  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedImage(dataUrl);
    stopCamera();
    setStatusMessage('Face captured. Review preview and click "Submit Biometric Enrollment".');
    setStatusType('info');
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    startCamera();
  };

  // Submit Enrollment to Backend Deep Learning Service
  const handleEnroll = async () => {
    if (!selectedStudent || !capturedImage) {
      setStatusMessage('Please capture a face photo before submitting.');
      setStatusType('warning');
      return;
    }

    setIsProcessing(true);
    setStatusMessage('Executing Deep Learning pipeline (RetinaFace alignment + ArcFace 512-d embedding)...');
    setStatusType('info');

    try {
      const base64Data = capturedImage.includes(',') ? capturedImage.split(',')[1] : capturedImage;

      const res = await fetch('http://localhost:5000/api/biometrics/enroll', {
        method: 'POST',
        headers: getHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          studentId: selectedStudent.id,
          image: base64Data
        })
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Face enrollment failed.');
      }

      // Update student in local transport context
      updateStudent(selectedStudent.id, { biometricStatus: 'Enrolled' });
      setStatusMessage(`Success: ${selectedStudent.name} (${selectedStudent.id}) face biometrics enrolled and securely encrypted!`);
      setStatusType('success');
      fetchStats();
    } catch (err) {
      setStatusMessage(`Enrollment Error: ${err.message}`);
      setStatusType('error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Delete Biometric Data
  const handleDeleteBiometrics = async () => {
    if (!selectedStudent) return;
    if (!confirm(`Are you sure you want to permanently delete biometric data for ${selectedStudent.name}?`)) {
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch(`http://localhost:5000/api/biometrics/enroll/${selectedStudent.id}`, {
        method: 'DELETE',
        headers: getHeaders(),
        credentials: 'include'
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Failed to delete biometrics.');
      }

      updateStudent(selectedStudent.id, { biometricStatus: 'Pending' });
      setCapturedImage(null);
      setStatusMessage(`Biometric enrollment deleted for ${selectedStudent.name}. Status reset to Pending.`);
      setStatusType('info');
      fetchStats();
    } catch (err) {
      setStatusMessage(`Deletion Error: ${err.message}`);
      setStatusType('error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Search Parents
  const handleSearchParents = async (e) => {
    e.preventDefault();
    if (!parentSearchQuery.trim()) return;
    try {
      const res = await fetch(`http://localhost:5000/api/parents/search?q=${encodeURIComponent(parentSearchQuery.trim())}`, {
        headers: getHeaders(),
        credentials: 'include'
      });
      const json = await res.json();
      setParentSearchResults(json.data?.parents || []);
    } catch (err) {
      console.error('Parent search failed:', err);
    }
  };

  // Link Parent Account
  const handleLinkParent = async (parentUserId) => {
    if (!selectedStudent) return;
    setIsLinkingParent(true);
    try {
      const res = await fetch('http://localhost:5000/api/parents/link', {
        method: 'POST',
        headers: getHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          parentUserId,
          studentId: selectedStudent.id
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Linking failed.');

      fetchLinkedParents(selectedStudent.id);
      setStatusMessage(`Parent account linked successfully to ${selectedStudent.name}.`);
      setStatusType('success');
    } catch (err) {
      setStatusMessage(`Linking Error: ${err.message}`);
      setStatusType('error');
    } finally {
      setIsLinkingParent(false);
    }
  };

  // Unlink Parent Account
  const handleUnlinkParent = async (parentUserId) => {
    if (!selectedStudent) return;
    if (!confirm('Remove this parent account link?')) return;
    try {
      const res = await fetch('http://localhost:5000/api/parents/unlink', {
        method: 'POST',
        headers: getHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          parentUserId,
          studentId: selectedStudent.id
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || 'Unlink failed.');

      fetchLinkedParents(selectedStudent.id);
      setStatusMessage('Parent account unlinked successfully.');
      setStatusType('info');
    } catch (err) {
      setStatusMessage(`Unlink Error: ${err.message}`);
      setStatusType('error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/40">
              Administrative Biometric Console
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            Student Face Recognition &amp; Biometric Enrollment
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Real Deep Learning model pipeline using RetinaFace face detection and ArcFace 512-dimensional embeddings.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={ArrowLeft}
            onClick={() => navigate('/students')}
          >
            Back to Student Directory
          </Button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">Total Registered</span>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">{biometricStats.totalStudents}</div>
          </div>
          <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300">
            <Users className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/20">
          <div>
            <span className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">Face Enrolled</span>
            <div className="text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-0.5">{biometricStats.totalEnrolled}</div>
          </div>
          <div className="p-3 bg-emerald-100 dark:bg-emerald-900/60 rounded-xl text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </Card>

        <Card className="p-4 flex items-center justify-between border-amber-200 dark:border-amber-800/60 bg-amber-50/20">
          <div>
            <span className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-400">Pending Enrollment</span>
            <div className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-0.5">{biometricStats.totalPending}</div>
          </div>
          <div className="p-3 bg-amber-100 dark:bg-amber-900/60 rounded-xl text-amber-700 dark:text-amber-300">
            <ScanFace className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Status Feedback Banner */}
      {statusMessage && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-start gap-3 transition-all ${
            statusType === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200'
              : statusType === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200'
              : statusType === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200'
              : 'bg-slate-50 border-slate-200 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200'
          }`}
        >
          {statusType === 'success' && <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
          {statusType === 'error' && <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />}
          {statusType === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />}
          {statusType === 'info' && <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
          <div className="flex-1 font-medium">{statusMessage}</div>
        </div>
      )}

      {/* Main Enrollment Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Webcam Video Feed & Capture Area */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="overflow-hidden border-slate-800 bg-slate-950 text-white relative">
            <div className="relative aspect-video sm:h-96 w-full bg-slate-900 flex items-center justify-center overflow-hidden">
              {/* Active Webcam Video Stream */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${isCameraActive && !capturedImage ? 'block' : 'hidden'}`}
              />

              {/* Static / Captured Image Preview */}
              {capturedImage ? (
                <img
                  src={capturedImage}
                  alt="Captured Student Face"
                  className="w-full h-full object-cover"
                />
              ) : !isCameraActive ? (
                <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700">
                    <Camera className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm">Webcam Inactive</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm">
                      Click &quot;Start Camera&quot; below to open the enrollment terminal and capture the student&apos;s face.
                    </p>
                  </div>
                </div>
              ) : null}

              {/* Alignment Bounding Box HUD Overlay */}
              {isCameraActive && !capturedImage && (
                <div className="absolute inset-12 sm:inset-16 border-2 border-dashed border-emerald-400/80 rounded-3xl pointer-events-none flex flex-col justify-between p-3.5 bg-emerald-500/5">
                  <div className="self-start bg-black/70 px-2 py-0.5 rounded text-[10px] font-mono text-emerald-400 backdrop-blur">
                    RETINAFACE ALIGNMENT GUIDE
                  </div>
                  <div className="self-end bg-black/70 px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 backdrop-blur">
                    POSITION FACE CENTERED
                  </div>
                </div>
              )}

              {/* Status Header Meta */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-xs pointer-events-none">
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/75 backdrop-blur border border-slate-700 text-slate-200">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isCameraActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                    }`}
                  />
                  {isCameraActive ? 'LIVE CAMERA STREAM' : 'ENROLLMENT PREVIEW'}
                </span>
                <span className="font-mono text-slate-300 bg-black/75 px-3 py-1 rounded-xl border border-slate-700">
                  {selectedStudent ? selectedStudent.id : 'NO STUDENT SELECTED'}
                </span>
              </div>
            </div>

            {/* Hidden canvas used for video snapshot extraction */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Camera Controls Bar */}
            <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {!isCameraActive && !capturedImage && (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Camera}
                    onClick={startCamera}
                  >
                    Start Camera
                  </Button>
                )}

                {isCameraActive && !capturedImage && (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={Camera}
                      onClick={capturePhoto}
                    >
                      Capture Face
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={stopCamera}
                    >
                      Cancel Camera
                    </Button>
                  </>
                )}

                {capturedImage && (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={RefreshCw}
                      onClick={retakePhoto}
                      disabled={isProcessing}
                    >
                      Retake Photo
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={ShieldCheck}
                      onClick={handleEnroll}
                      disabled={isProcessing}
                    >
                      {isProcessing ? 'Processing AI...' : 'Submit Biometric Enrollment'}
                    </Button>
                  </>
                )}
              </div>

              {selectedStudent && selectedStudent.biometricStatus === 'Enrolled' && (
                <Button
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={handleDeleteBiometrics}
                  disabled={isProcessing}
                >
                  Delete Biometrics
                </Button>
              )}
            </div>
          </Card>

          {/* Model Specification Card */}
          <Card className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Deep Learning Model Pipeline
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 uppercase block">Detection</span>
                <span className="font-bold text-slate-900 dark:text-white">RetinaFace</span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 uppercase block">Recognition</span>
                <span className="font-bold text-slate-900 dark:text-white">ArcFace (512-d)</span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 uppercase block">Model Pack</span>
                <span className="font-bold text-slate-900 dark:text-white">buffalo_l</span>
              </div>
              <div className="p-2.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 uppercase block">Storage Security</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">AES-256-GCM</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column (5 cols): Student Selection, Profile & Parent Linking */}
        <div className="lg:col-span-5 space-y-4">
          {/* Student Profile Card */}
          <Card className="p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
              <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Target Student Profile
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Select student to register biometric face embeddings:
            </p>

            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium focus:ring-2 focus:ring-emerald-500/20 text-slate-900 dark:text-slate-100"
            >
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} — {st.id} ({st.biometricStatus})
                </option>
              ))}
            </select>

            {selectedStudent && (
              <div className="mt-4 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedStudent.avatar}
                    alt={selectedStudent.name}
                    className="w-14 h-14 rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                  />
                  <div className="min-w-0 flex-1">
                    <h5 className="font-bold text-slate-900 dark:text-white text-sm truncate">{selectedStudent.name}</h5>
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-semibold">{selectedStudent.id}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">{selectedStudent.course}</p>
                  </div>
                  <Badge variant={selectedStudent.biometricStatus === 'Enrolled' ? 'success' : 'warning'}>
                    {selectedStudent.biometricStatus}
                  </Badge>
                </div>

                <div className="border-t border-slate-200 dark:border-slate-700 pt-2.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Department:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">{selectedStudent.department}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Assigned Bus:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{selectedStudent.assignedBus} ({selectedStudent.assignedRoute})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Designated Stop:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">{selectedStudent.pickupStop}</span>
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Parent Account Linking Card */}
          <Card className="p-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Authenticated Parent Account Linking
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Link registered parent user accounts to this student for authenticated portal access:
            </p>

            {/* Currently Linked Parents */}
            <div className="space-y-2 mb-4">
              <span className="text-[11px] font-bold uppercase text-slate-500 block">Currently Linked Parent Accounts:</span>
              {linkedParents.length === 0 ? (
                <div className="p-3 bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-xl text-amber-900 dark:text-amber-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>No parent account linked yet. Link a registered parent account below.</span>
                </div>
              ) : (
                linkedParents.map((parent) => (
                  <div
                    key={parent._id}
                    className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">{parent.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{parent.email}</div>
                    </div>
                    <Button
                      variant="danger"
                      size="sm"
                      icon={Unlink}
                      onClick={() => handleUnlinkParent(parent._id)}
                    >
                      Unlink
                    </Button>
                  </div>
                ))
              )}
            </div>

            {/* Search and Link Existing Parent User */}
            <form onSubmit={handleSearchParents} className="space-y-2">
              <span className="text-[11px] font-bold uppercase text-slate-500 block">Search Registered Parents:</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Search parent by name, email or username..."
                  value={parentSearchQuery}
                  onChange={(e) => setParentSearchQuery(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                <Button type="submit" variant="secondary" size="sm" icon={Search}>
                  Search
                </Button>
              </div>
            </form>

            {/* Search Results List */}
            {parentSearchResults.length > 0 && (
              <div className="mt-3 space-y-1.5 max-h-48 overflow-y-auto">
                <span className="text-[10px] uppercase font-bold text-slate-400">Search Results:</span>
                {parentSearchResults.map((p) => {
                  const alreadyLinked = linkedParents.some(lp => lp._id === p._id);
                  return (
                    <div
                      key={p._id}
                      className="p-2 bg-white dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs"
                    >
                      <div className="min-w-0 flex-1 mr-2">
                        <div className="font-bold text-slate-900 dark:text-white truncate">{p.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{p.email}</div>
                      </div>
                      {alreadyLinked ? (
                        <Badge variant="success" size="sm">Linked</Badge>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          icon={Link2}
                          disabled={isLinkingParent}
                          onClick={() => handleLinkParent(p._id)}
                        >
                          Link Account
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
export default FaceEnrollment;

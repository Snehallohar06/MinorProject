import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { io as socketIO } from 'socket.io-client';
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
  GraduationCap,
  Bell,
  Check,
  Filter,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  Info,
  ChevronRight,
  Loader2,
  X
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function ParentDashboard() {
  const [wardStudent, setWardStudent] = useState(null);
  const [assignedBus, setAssignedBus] = useState(null);
  const [wardRecords, setWardRecords] = useState([]);
  const [wardNotifications, setWardNotifications] = useState([]);
  const [unreadWardCount, setUnreadWardCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [notifFilter, setNotifFilter] = useState('ALL');
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [arrivalPopup, setArrivalPopup] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = localStorage.getItem('visiontrack_token');
        const res = await fetch(`${API_BASE}/parent/dashboard`, {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch parent dashboard (${res.status})`);
        }

        const json = await res.json();
        const data = json.data || json;

        setWardStudent(data.wardStudent || null);
        setAssignedBus(data.assignedBus || null);
        setWardRecords(data.wardRecords || []);
        setWardNotifications(data.wardNotifications || []);
        setUnreadWardCount(data.unreadWardCount ?? (data.wardNotifications || []).filter(n => !n.read).length);

        // Pop arrival message on Parent Dashboard open when student has arrived/boarded
        if (data.wardStudent) {
          const student = data.wardStudent;
          const notifs = data.wardNotifications || [];
          const arrivalNotif =
            notifs.find(
              n => !n.read && (n.category === 'arrival' || n.category === 'boarding') && (!n.studentId || n.studentId === student.id)
            ) ||
            notifs.find(
              n => (n.category === 'arrival' || n.category === 'boarding') && n.studentId === student.id
            );

          if (arrivalNotif || student.currentTripStatus === 'Boarded') {
            setArrivalPopup({
              studentName: student.name,
              studentId: student.id,
              busId: arrivalNotif?.busId || student.assignedBus || '',
              stopName: student.pickupStop || '',
              time: arrivalNotif?.timestamp || (student.lastBoardingTime && student.lastBoardingTime !== '—' ? student.lastBoardingTime : ''),
              description:
                arrivalNotif?.description ||
                `${student.name} has arrived and boarded ${student.assignedBus || 'the university bus'}${student.pickupStop ? ` at ${student.pickupStop}` : ''}.`,
              notificationId: arrivalNotif && !arrivalNotif.read ? (arrivalNotif.id || arrivalNotif._id) : null
            });
          }
        }
      } catch (err) {
        console.error('ParentDashboard fetch error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  // ── Socket.IO: real-time transport notifications ──────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('visiontrack_token');
    if (!token) return;

    const socket = socketIO('http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 2000,
    });

    socket.on('transport_notification', ({ notification }) => {
      setWardNotifications(prev => [notification, ...prev]);
      setUnreadWardCount(prev => prev + 1);
      if (notification && (notification.category === 'arrival' || notification.category === 'boarding')) {
        setArrivalPopup({
          studentName: notification.studentName || 'Your Ward',
          studentId: notification.studentId || '',
          busId: notification.busId || '',
          stopName: '',
          time: notification.timestamp || notification.time || 'Just now',
          description: notification.description || `${notification.studentName || 'Student'} has arrived.`,
          notificationId: notification.id || notification._id || null
        });
      }
    });

    socket.on('connect_error', (err) => {
      console.warn('[Socket.IO] Connection error:', err.message);
    });

    return () => {
      socket.disconnect();
    };
  }, []);
  // ─────────────────────────────────────────────────────────────────────────

  const markAsRead = async (id) => {
    try {
      const token = localStorage.getItem('visiontrack_token');
      await fetch(`${API_BASE}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      setWardNotifications(prev => prev.map(n => n.id === id || n._id === id ? { ...n, read: true } : n));
      setUnreadWardCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('visiontrack_token');
      await fetch(`${API_BASE}/notifications/read-all`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      setWardNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadWardCount(0);
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
    }
  };

  const dismissArrivalPopup = () => {
    const notifId = arrivalPopup?.notificationId;
    setArrivalPopup(null);
    if (notifId) {
      markAsRead(notifId);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 animate-spin" />
          <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">Loading parent dashboard…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-2">
          <p className="text-sm text-rose-600 dark:text-rose-400 font-semibold">Failed to load dashboard</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!wardStudent) {
    return (
      <div className="space-y-6">
        <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-amber-200/70 dark:border-amber-700/40">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                No Ward Student Linked Yet
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Your parent account is active, but no university student ID is currently linked to this account. Please ask the MIT-VPU Transport Administrator to link your child&apos;s student profile to your parent account.
              </p>
            </div>
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
            <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-1.5">
              <Bell className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Announcements &amp; Alerts
            </h4>
            {unreadWardCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
              >
                Mark All Read
              </button>
            )}
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[360px] overflow-y-auto">
            {wardNotifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-600 dark:text-slate-400">
                No announcements or notifications at this time.
              </div>
            ) : (
              wardNotifications.map((notif) => (
                <div key={notif.id || notif._id} className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{notif.title}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{notif.description}</p>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono shrink-0">{notif.date}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    );
  }

  const filteredWardNotifications = wardNotifications.filter(n => {
    if (notifFilter === 'UNREAD') return !n.read;
    if (notifFilter === 'ALL') return true;
    return n.category === notifFilter;
  });

  const handleExportWardLogs = () => {
    const csvContent =
      'Date,Time,Event,Stop,Method,Bus,Route,Status\n' +
      wardRecords
        .map(
          r =>
            `"${r.date}","${r.timestamp}","${r.eventType}","${r.stopName}","${r.method}","${r.busId}","${r.routeNumber}","Completed"`
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${wardStudent.name.replace(/\s+/g, '_')}_Travel_History.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  // Fallback safe accessor for assignedBus fields
  const busData = assignedBus || {};

  return (
    <div className="space-y-6">
      {/* Student Transit Status Hero Card */}
      <div className="liquid-glass relative overflow-hidden rounded-3xl p-6 sm:p-7">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-0 dark:opacity-45 blur-[80px]"
          style={{
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.45) 0%, transparent 72%)',
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 pb-6 border-b border-slate-200/70 dark:border-white/[0.08]">
          <div className="flex items-center gap-4 sm:gap-5">
            <img
              src={wardStudent.avatar}
              alt={wardStudent.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-emerald-500/40 shadow-[0_0_15px_rgba(5,150,105,0.3)]"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-300/60 dark:border-emerald-400/30">
                  Enrolled Ward • Parent Portal
                </span>
                <Badge variant={wardStudent.currentTripStatus === 'Boarded' ? 'success' : 'primary'} dot>
                  {wardStudent.currentTripStatus === 'Boarded' ? 'On University Bus (Morning Run)' : wardStudent.currentTripStatus}
                </Badge>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1.5 tracking-tight">
                {wardStudent.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
                {wardStudent.course} • <span className="text-slate-700 dark:text-white font-semibold">{wardStudent.department}</span>
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">{wardStudent.id}</span>
                <span>•</span>
                <span>{wardStudent.academicYear} ({wardStudent.semester})</span>
                <span>•</span>
                <span className="text-emerald-800 dark:text-emerald-300 font-medium">{wardStudent.specialization}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <NavLink to="/tracking" className="flex-1 sm:flex-initial">
              <Button variant="primary" icon={MapPin} className="w-full">
                Track Bus Live
              </Button>
            </NavLink>
            <Button
              variant="secondary"
              icon={Download}
              onClick={handleExportWardLogs}
              title="Download travel history CSV"
            >
              Export Records
            </Button>
          </div>
        </div>

        {downloadSuccess && (
          <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Ward travel history CSV exported successfully.</span>
          </div>
        )}

        {/* Boarding status timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
            <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Morning Boarding Stamp</p>
            <div className="flex items-center gap-2 mt-1.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                {wardStudent.lastBoardingTime !== '—' ? wardStudent.lastBoardingTime : wardStudent.scheduledTime}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Verified at <strong className="text-slate-800 dark:text-white">{wardStudent.pickupStop}</strong>
            </p>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-medium bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full inline-block mt-2 border border-emerald-200 dark:border-emerald-800">
              Biometric Verified
            </span>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
            <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Campus Arrival ETA</p>
            <div className="flex items-center gap-2 mt-1.5">
              <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">08:10 AM</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              MIT-VPU Campus Terminal Porch
            </p>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-medium bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full inline-block mt-2 border border-emerald-200 dark:border-emerald-800">
              On Schedule
            </span>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
            <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Assigned Bus & Route</p>
            <div className="flex items-center gap-2 mt-1.5">
              <Bus className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
              <span className="text-base font-extrabold text-slate-900 dark:text-white">
                {wardStudent.assignedBus}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400 font-normal">({wardStudent.assignedRoute})</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-mono">
              Vehicle: {busData.vehicleNumber || 'N/A'}
            </p>
            <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full inline-block mt-2 border border-slate-200 dark:border-slate-600">
              Seat: {wardStudent.seatNumber}
            </span>
          </div>

          <div className="p-4 bg-white dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs">
            <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Primary Bus Driver</p>
            <div className="flex items-center gap-2 mt-1.5">
              <Phone className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{busData.driverName || 'N/A'}</span>
            </div>
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-mono mt-1 font-semibold">
              {busData.driverPhone || 'N/A'}
            </p>
            <span className="text-[10px] text-amber-700 dark:text-amber-300 font-medium bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full inline-block mt-2 border border-amber-200 dark:border-amber-800">
              Attendant: {busData.attendantName || 'N/A'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Column Travel Logs, Right Column Notifications & Support */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Recent Boarding & Travel History */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="overflow-hidden">
            <CardHeader
              title="Recent Boarding & Campus Drop-Off History"
              subtitle={`Biometric transit stamps logged for ${wardStudent.name}`}
              action={
                <span className="text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-lg font-semibold border border-emerald-200 dark:border-emerald-800">
                  {wardRecords.length} Recorded Trips
                </span>
              }
            />

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 sm:px-6">Event & Stop</th>
                    <th className="py-3 px-4">Bus & Route</th>
                    <th className="py-3 px-4">Verification</th>
                    <th className="py-3 px-4 sm:px-6 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                  {wardRecords.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="py-8 text-center text-slate-600 dark:text-slate-400 text-xs">
                        No recent travel records available for this student.
                      </td>
                    </tr>
                  ) : (
                    wardRecords.map((log) => (
                      <tr key={log.id || log._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-3 px-4 sm:px-6">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              log.eventType === 'Boarding' ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400' : 'bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-400'
                            }`}>
                              <ScanFace className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white">{log.eventType}</p>
                              <p className="text-[11px] text-slate-600 dark:text-slate-400">{log.stopName}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">{log.busId}</span>
                          <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium block">{log.routeNumber}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-md">
                            {log.method}
                          </span>
                        </td>
                        <td className="py-3 px-4 sm:px-6 text-right">
                          <span className="font-mono font-bold text-slate-900 dark:text-white text-xs">{log.timestamp}</span>
                          <span className="text-[10px] text-slate-600 dark:text-slate-400 font-medium block">{log.date}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Column (5 cols): Ward-Specific Notification History */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/50">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Ward Notification Feed
                  </h4>
                  {unreadWardCount > 0 && (
                    <span className="bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {unreadWardCount} New
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Automated alerts for {wardStudent.name}
                </p>
              </div>

              {unreadWardCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 font-semibold"
                >
                  Mark All Read
                </button>
              )}
            </div>

            {/* Notification Filters */}
            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto bg-white dark:bg-slate-900 text-xs">
              {[
                { id: 'ALL', label: 'All Alerts' },
                { id: 'UNREAD', label: `Unread (${unreadWardCount})` },
                { id: 'boarding', label: 'Boarding' },
                { id: 'delay', label: 'Delays' },
                { id: 'arrival', label: 'Arrivals' }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setNotifFilter(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                    notifFilter === f.id
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Notification Cards */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[460px] overflow-y-auto">
              {filteredWardNotifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-600 dark:text-slate-400">
                  No alerts match your filter for this student.
                </div>
              ) : (
                filteredWardNotifications.map((notif) => (
                  <div
                    key={notif.id || notif._id}
                    className={`p-4 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/60 ${
                      !notif.read ? 'bg-emerald-50/30 dark:bg-emerald-950/20' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 shrink-0">
                        {notif.type === 'success' && (
                          <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                        )}
                        {notif.type === 'warning' && (
                          <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                            <AlertTriangle className="w-4 h-4" />
                          </div>
                        )}
                        {notif.type === 'info' && (
                          <div className="w-7 h-7 rounded-lg bg-teal-100 dark:bg-teal-950/80 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                            <Info className="w-4 h-4" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className={`text-xs ${!notif.read ? 'font-bold text-slate-900 dark:text-white' : 'font-semibold text-slate-700 dark:text-slate-300'}`}>
                            {notif.title}
                          </p>
                          <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono shrink-0">
                            {notif.time || notif.timestamp}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                          {notif.description}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400">
                          <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-mono text-slate-600 dark:text-slate-300">
                            {notif.timestamp} • {notif.date}
                          </span>
                          {!notif.read && (
                            <button
                              onClick={() => markAsRead(notif.id || notif._id)}
                              className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" /> Mark Read
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Emergency Contacts Card */}
          <Card className="p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> University Safety & Helpline
            </h4>
            <div className="p-3 bg-emerald-50/70 dark:bg-emerald-950/40 rounded-xl border border-emerald-100 dark:border-emerald-900/60 text-xs text-emerald-950 dark:text-emerald-200 space-y-1.5">
              <p className="font-semibold text-emerald-950 dark:text-emerald-100">MIT-VPU Solapur Transport Control Desk</p>
              <p className="text-[11px] text-emerald-800 dark:text-emerald-300 leading-relaxed">
                Parents are alerted via SMS and portal notifications upon doorway biometric verification. For questions, contact:
              </p>
              <div className="font-mono text-[11px] text-emerald-900 dark:text-emerald-200 pt-1 space-y-0.5">
                <p>• Dispatch: +91 (0217) 2744-800</p>
                <p>• Emergency Transit Coordinator: Ext. 108</p>
                <p>• Assigned Vehicle: {busData.vehicleNumber || 'N/A'} ({busData.routeNumber || 'N/A'})</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Student Arrival Popup Modal */}
      {arrivalPopup && createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-emerald-200 dark:border-emerald-700/60 p-6 animate-in fade-in zoom-in-95 duration-150">
            <button
              type="button"
              onClick={dismissArrivalPopup}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close arrival message"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 pr-4">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  Student Arrival Alert
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  {arrivalPopup.studentName} has arrived
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {arrivalPopup.description}
                </p>
                {(arrivalPopup.busId || arrivalPopup.time) && (
                  <p className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 pt-1">
                    {[arrivalPopup.busId, arrivalPopup.time].filter(Boolean).join(' • ')}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <Button variant="primary" onClick={dismissArrivalPopup}>
                OK
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation } from 'react-router-dom';

import {
  Bus,
  MapPin,
  Clock,
  ShieldCheck,
  ScanFace,
  Users,
  GraduationCap,
  Shield,
  ArrowRight,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Radio,
  Sparkles,
  KeyRound,
  LogOut,
  Navigation,
  Gauge,
  IdCard,
  CheckCircle2,
  X,
  UserPlus,
  Phone
} from 'lucide-react';

import {
  useAuth,
  DEMO_CREDENTIALS,
  getRoleDefaultPath
} from '../../context/AuthContext';

import { Button } from '../../components/common/Button';
import { PasswordRecoveryModal } from '../../components/auth/PasswordRecoveryModal';
import { ThemeToggle } from '../../components/common/ThemeToggle';
export function LoginPage() {
  const { isAuthenticated, currentUser, currentRoleId, login, loginAsRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [recoveryTab, setRecoveryTab] = useState('forgot');

  // Parent self-registration modal state
  const [showParentRegister, setShowParentRegister] = useState(false);
  const [regError, setRegError] = useState(null);
  const [regSuccess, setRegSuccess] = useState(null);
  const [regLoading, setRegLoading] = useState(false);
  const [regForm, setRegForm] = useState({
    name: '', email: '', username: '', password: '', confirmPassword: '', wardStudentId: '', phone: ''
  });

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await login(identifier, password);
      setLoading(false);

      if (res.success) {
        const dest = location.state?.from?.pathname || getRoleDefaultPath(res.roleId);
        navigate(dest, { replace: true });
      } else {
        setError(res.message);
      }
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Login failed. Please check credentials.');
    }
  };

  const handleQuickLogin = async (roleId) => {
    setError(null);
    setLoading(true);
    try {
      const res = await loginAsRole(roleId);
      setLoading(false);
      if (res.success) {
        const dest = location.state?.from?.pathname || getRoleDefaultPath(res.roleId);
        navigate(dest, { replace: true });
      } else {
        setError(res.message);
      }
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Quick login failed.');
    }
  };

  const fillCredentials = (email, pass) => {
    setIdentifier(email);
    setPassword(pass);
    setError(null);
  };

  // Parent self-registration handler
  const handleParentRegister = async (e) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(null);

    if (!regForm.name.trim() || !regForm.email.trim() || !regForm.password) {
      setRegError('Name, email, and password are required.');
      return;
    }
    if (regForm.password.length < 6) {
      setRegError('Password must be at least 6 characters.');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setRegError('Passwords do not match.');
      return;
    }

    const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    setRegLoading(true);
    try {
      const username = regForm.username.trim() ||
        regForm.email.toLowerCase().trim().split('@')[0].replace(/[^a-z0-9]/g, '');

      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regForm.name.trim(),
          email: regForm.email.toLowerCase().trim(),
          username,
          password: regForm.password,
          role: 'parent',
          phone: regForm.phone.trim() || '',
          wardStudentId: regForm.wardStudentId.trim() || ''
        })
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setRegError(json.message || 'Registration failed. Please try again.');
        return;
      }

      setRegSuccess(`Account created! You can now log in with ${regForm.email.toLowerCase().trim()}`);
      setRegForm({ name: '', email: '', username: '', password: '', confirmPassword: '', wardStudentId: '', phone: '' });
    } catch (err) {
      setRegError('Unable to connect to the server. Please ensure the backend is running.');
    } finally {
      setRegLoading(false);
    }
  };

  const getRoleIcon = (roleId) => {
    switch (roleId) {
      case 'admin':
        return Shield;
      case 'staff':
        return Bus;
      case 'parent':
        return Users;
      case 'student':
        return GraduationCap;
      default:
        return Users;
    }
  };

  const getRoleBadgeColor = (roleId) => {
    switch (roleId) {
      case 'admin':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
      case 'staff':
        return 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/30';
      case 'parent':
        return 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';
      case 'student':
        return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
      default:
        return 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30';
    }
  };

  return (
    <div className="min-h-screen lg:h-screen lg:max-h-screen lg:overflow-hidden bg-[#faf9f5] dark:bg-[#0f141c] text-slate-900 dark:text-slate-100 flex flex-col justify-between relative selection:bg-emerald-500 selection:text-white transition-colors">
      {/* ── Background Subtle Aesthetics ── */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40 dark:opacity-20"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 50% -10%, rgba(16, 185, 129, 0.14) 0%, rgba(13, 148, 136, 0.08) 35%, transparent 80%)',
        }}
      />

      {/* Subtle Solapur Road Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(16, 185, 129, 0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 185, 129, 0.3) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* ── Enterprise University Header ── */}
      <header className="relative z-30 w-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 shadow-2xs shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-2.5 flex items-center justify-between gap-4">
          {/* Brand Identity & University Tag */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-700 flex items-center justify-center text-white shadow-md shadow-emerald-600/25 ring-1 ring-white/20 shrink-0">
              <Bus className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white">VisionTrack</span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                  MIT Vishwaprayag University
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                Department of Student Transit &amp; Campus Safety • Solapur
              </p>
            </div>
          </div>

          {/* Right: Live GPS Telemetry, Helpline & Theme Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Live GPS Route Status Pill */}
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-700 dark:text-slate-200 shadow-2xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-gps-beacon shrink-0" />
              <span className="font-semibold hidden sm:inline">Live GPS Feed:</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-mono font-bold">4 Solapur Routes Active</span>
            </div>

            {/* Helpline contact (visible on md+) */}
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <Phone className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Transit Desk: <strong>+91 (0217) 2744-900</strong></span>
            </div>

            {/* Integrated Theme Toggle */}
            <ThemeToggle variant="dropdown" className="shrink-0" />
          </div>
        </div>
      </header>

      {/* ── Main Stage (Split-Screen Layout fitting in 100vh on Desktop) ── */}
      <main className="relative z-20 flex-1 min-h-0 flex items-center px-4 sm:px-6 lg:px-8 py-1 sm:py-2 max-w-7xl w-full mx-auto overflow-y-auto lg:overflow-visible">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center py-2 lg:py-0">
          
          {/* ════════════ LEFT COLUMN: Identity, Login Form & 2x2 Personas (5 cols) ════════════ */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-3 sm:space-y-3.5">
            {/* Active Session Notice if already signed in */}
            {isAuthenticated && currentUser && (
              <div className="p-2.5 bg-emerald-50 dark:bg-slate-800/90 border border-emerald-500/30 rounded-xl flex items-center justify-between gap-2 shadow-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <div className="text-[11px] truncate">
                    <span className="text-slate-500 dark:text-slate-400">Signed in: </span>
                    <strong className="text-slate-900 dark:text-white font-semibold">{currentUser.name}</strong>{' '}
                    <span className="text-emerald-700 dark:text-emerald-300">({currentUser.label})</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate(getRoleDefaultPath(currentRoleId))}
                    icon={ArrowRight}
                    iconPosition="right"
                    className="text-xs py-1 px-2.5 h-auto"
                  >
                    Dashboard
                  </Button>
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="p-1 text-slate-400 hover:text-rose-500 transition-colors"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Project Title & Heading */}
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold">
                <Navigation className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>Smart Fleet &amp; Biometric Monitoring</span>
              </div>

              <h1 className="text-2xl sm:text-3xl xl:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                Vision-Based Student Monitoring System
              </h1>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Enter your university transport credentials to access real-time GPS telemetry and student boarding verification.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-2.5 bg-rose-500/15 border border-rose-400/30 rounded-xl text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="flex-1 font-medium leading-snug">{error}</div>
              </div>
            )}

            {/* Sign In Form */}
            <form onSubmit={handleFormSubmit} className="space-y-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  User ID or Email
                </label>
                <div className="relative">
                  <IdCard className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. admin@mitvpu.ac.in or MITVPU-2024-CSE-042"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all shadow-xs"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryTab('forgot');
                      setRecoveryOpen(true);
                    }}
                    className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline transition-colors"
                  >
                    Forgot / Change Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-9 py-2 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all font-mono shadow-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-600/30 hover:shadow-lg transition-all duration-150 active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In to VisionTrack'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Parent Self-Registration Link */}
            <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-200/60 dark:border-slate-800/60">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">New Parent / Guardian?</span>
              <button
                type="button"
                onClick={() => {
                  setRegError(null);
                  setRegSuccess(null);
                  setShowParentRegister(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 hover:underline cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Register Parent Account</span>
              </button>
            </div>

            {/* ── Demo Personas Quick Launch (2x2 Compact Grid) ── */}
            <div className="pt-1.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> One-Click Demo Personas
                </span>
                <span className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">Instant Login</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {DEMO_CREDENTIALS.map((cred) => {
                  const RoleIcon = getRoleIcon(cred.roleId);
                  const badgeColor = getRoleBadgeColor(cred.roleId);

                  return (
                    <div
                      key={cred.roleId}
                      className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-800/60 hover:bg-emerald-50/50 dark:hover:bg-slate-800 hover:border-emerald-500/40 transition-all duration-150 flex items-center justify-between gap-1.5 shadow-2xs group"
                    >
                      <button
                        type="button"
                        onClick={() => handleQuickLogin(cred.roleId)}
                        className="flex items-center gap-2 flex-1 text-left min-w-0"
                        title={`Log in as ${cred.roleLabel}`}
                      >
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${badgeColor}`}>
                          <RoleIcon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                            {cred.roleLabel}
                          </p>
                          <p className="text-[10px] text-slate-600 dark:text-slate-400 truncate font-mono">
                            {cred.email.split('@')[0]}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => fillCredentials(cred.email, cred.password)}
                        className="p-1 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-700 rounded-md transition-colors shrink-0"
                        title="Fill form inputs"
                      >
                        <KeyRound className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ════════════ RIGHT COLUMN: Transport Illustration & Live Telemetry (7 cols) ════════════ */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800/90 shadow-xl backdrop-blur-xl p-4 sm:p-5 flex flex-col justify-between space-y-3.5 relative overflow-hidden">
              
              {/* Header inside Showcase Card */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-gps-beacon shrink-0" />
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      BUS 01 • Solapur Route Corridor 01
                    </h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                      Vehicle: MH-14/XX-1001 • Driver: Marcus Chen
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                    In Transit • On Schedule
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg hidden sm:inline-block">
                    38 km/h
                  </span>
                </div>
              </div>

              {/* Animated Live Bus Corridor Stage */}
              <div className="relative w-full rounded-2xl bg-gradient-to-b from-slate-100/90 to-slate-200/70 dark:from-slate-800/60 dark:to-slate-900/80 border border-slate-200/80 dark:border-slate-800 p-2 sm:p-2.5 overflow-hidden shadow-inner">
                {/* Top Road Corridor Label / Telemetry Info */}
                <div className="flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400 font-mono px-1 pb-1">
                  <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold">
                    <Radio className="w-3 h-3 text-emerald-600 dark:text-emerald-400 animate-pulse" />
                    <span>Corridor 01 • Live Transit Lane</span>
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Right → Left Cruise • 38 km/h
                  </span>
                </div>

                {/* Active Road Surface with Centerline & Boundary markers */}
                <div className="bus-road-track relative w-full h-28 sm:h-32 overflow-hidden flex items-end">
                  {/* Road Asphalt Bed */}
                  <div className="absolute inset-x-0 bottom-0 h-11 bg-slate-300/80 dark:bg-slate-950/70 rounded-xl border-t border-slate-300/90 dark:border-slate-700/60">
                    {/* Dashed Center Road Stripe */}
                    <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-0.5 border-t border-dashed border-amber-400/70 dark:border-amber-400/50" />
                  </div>

                  {/* Moving Bus Container - Travels continuously from Right to Left */}
                  <div className="bus-drive-wrapper absolute bottom-0.5 left-0 w-[270px] sm:w-[320px] md:w-[350px] pointer-events-none select-none">
                    <svg
                      viewBox="0 0 460 160"
                      className="w-full h-auto drop-shadow-[0_10px_20px_rgba(0,0,0,0.18)] dark:drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)]"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        <linearGradient id="loginBusBodyGrad" x1="100%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#ffffff" />
                          <stop offset="55%" stopColor="#f8fafc" />
                          <stop offset="100%" stopColor="#e2e8f0" />
                        </linearGradient>
                        <linearGradient id="loginGlassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#1e293b" />
                          <stop offset="100%" stopColor="#0f172a" />
                        </linearGradient>
                        <linearGradient id="loginEmeraldStripe" x1="100%" y1="0%" x2="0%" y2="0%">
                          <stop offset="0%" stopColor="#047857" />
                          <stop offset="50%" stopColor="#059669" />
                          <stop offset="100%" stopColor="#0d9488" />
                        </linearGradient>
                      </defs>

                      {/* Ground Shadow */}
                      <ellipse cx="230" cy="148" rx="195" ry="10" fill="rgba(0,0,0,0.25)" filter="blur(3px)" />

                      {/* Main Coach Body (Facing Left towards direction of travel) */}
                      <path
                        d="M425 125 L415 32 Q412 16 392 16 L70 16 Q42 16 35 42 L25 125 Z"
                        fill="url(#loginBusBodyGrad)"
                        stroke="#94a3b8"
                        strokeWidth="1.25"
                      />

                      {/* Roof AC Pod */}
                      <rect x="140" y="6" width="180" height="10" rx="4" fill="#64748b" />
                      <line x1="160" y1="11" x2="300" y2="11" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 4" />

                      {/* Digital LED Route Display Visor (Front Left) */}
                      <rect x="38" y="22" width="62" height="15" rx="2" fill="#020617" />
                      <text x="69" y="33" fill="#34d399" fontSize="8" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                        MIT-VPU
                      </text>

                      {/* Windshield & Windows (Front Left) */}
                      <path d="M98 42 L38 45 L42 84 L100 84 Z" fill="url(#loginGlassGrad)" stroke="#334155" strokeWidth="1" />
                      <path d="M85 46 L50 48 L65 81 L95 81 Z" fill="rgba(255,255,255,0.08)" />

                      {/* Passenger Windows */}
                      <rect x="108" y="42" width="62" height="42" rx="2" fill="url(#loginGlassGrad)" />
                      <rect x="178" y="42" width="62" height="42" rx="2" fill="url(#loginGlassGrad)" />
                      <rect x="248" y="42" width="62" height="42" rx="2" fill="url(#loginGlassGrad)" />
                      <rect x="318" y="42" width="62" height="42" rx="2" fill="url(#loginGlassGrad)" />

                      {/* Passenger Silhouettes */}
                      <circle cx="209" cy="59" r="4.5" fill="#64748b" />
                      <path d="M201 72 Q209 65 217 72 Z" fill="#64748b" />
                      <circle cx="349" cy="59" r="4.5" fill="#64748b" />
                      <path d="M341 72 Q349 65 357 72 Z" fill="#64748b" />

                      {/* Emerald University Livery Stripe */}
                      <path d="M30 92 L420 92 L419 104 L32 104 Z" fill="url(#loginEmeraldStripe)" />
                      <text x="225" y="101" fill="#ffffff" fontSize="7.2" fontWeight="bold" letterSpacing="1.8" fontFamily="sans-serif" textAnchor="middle">
                        MIT VISHWAPRAYAG UNIVERSITY • TRANSIT
                      </text>

                      {/* Front Entrance Doorway (Left) */}
                      <rect x="64" y="92" width="34" height="38" rx="1" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
                      <line x1="81" y1="92" x2="81" y2="130" stroke="#94a3b8" strokeWidth="1" />
                      <rect x="67" y="96" width="11" height="17" fill="#1e293b" />
                      <rect x="84" y="96" width="11" height="17" fill="#1e293b" />

                      {/* Biometric Face Scanner Node by door */}
                      <circle cx="104" cy="108" r="3" fill="#10b981" />
                      <circle cx="104" cy="108" r="5" stroke="#34d399" strokeWidth="0.8" opacity="0.6" />

                      {/* Front Headlights & Cyan Beam Shining Left */}
                      <rect x="28" y="98" width="6" height="11" rx="2" fill="#38bdf8" />
                      <polygon points="28,100 0,92 0,118 28,110" fill="rgba(56, 189, 248, 0.22)" />

                      {/* Rear Tail lights (Right) */}
                      <rect x="414" y="98" width="4" height="11" rx="1" fill="#ef4444" />
                      <rect x="412" y="96" width="2" height="15" rx="1" fill="rgba(239, 68, 68, 0.4)" filter="blur(2px)" />

                      {/* Wheels & Fenders */}
                      <rect x="85" y="108" width="60" height="26" rx="12" fill="#090d16" />
                      <circle cx="115" cy="126" r="20" fill="#0f172a" stroke="#334155" strokeWidth="3" />
                      <circle cx="115" cy="126" r="13" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
                      <circle cx="115" cy="126" r="4.5" fill="#059669" />

                      <rect x="315" y="108" width="60" height="26" rx="12" fill="#090d16" />
                      <circle cx="345" cy="126" r="20" fill="#0f172a" stroke="#334155" strokeWidth="3" />
                      <circle cx="345" cy="126" r="13" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
                      <circle cx="345" cy="126" r="4.5" fill="#059669" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* ── Solapur GPS Corridor Route Line ── */}
              <div className="space-y-1.5 px-1">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold">
                    <MapPin className="w-3.5 h-3.5" /> Stop 1: Vimantal Gate
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 font-mono text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                    Corridor 01
                  </span>
                  <span className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200 font-bold">
                    <MapPin className="w-3.5 h-3.5 text-amber-500" /> MIT-VPU Campus Terminal
                  </span>
                </div>

                {/* Route progress track with animated live stream & beacon */}
                <div className="relative w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 overflow-hidden shadow-inner">
                  {/* Base gradient progress */}
                  <div
                    className="h-full bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400 rounded-full relative overflow-hidden"
                    style={{ width: '68%' }}
                  >
                    {/* Live route shimmer */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-full animate-route-shimmer" />
                  </div>

                  {/* Moving Telemetry Signal Packet along route */}
                  <div className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_#34d399] animate-route-ping pointer-events-none" />

                  {/* Current Live Waypoint Marker at 68% */}
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none"
                    style={{ left: '68%' }}
                  >
                    <span className="absolute w-4 h-4 rounded-full bg-emerald-400/50 animate-ping" />
                    <span className="relative w-2.5 h-2.5 rounded-full bg-emerald-300 border-2 border-white dark:border-slate-900 shadow-sm shadow-emerald-500" />
                  </div>
                </div>

                {/* 4 Waypoints Labels */}
                <div className="grid grid-cols-4 text-center text-[10px] font-medium pt-0.5">
                  <div className="text-left text-slate-600 dark:text-slate-400">
                    <span className="block font-bold text-slate-800 dark:text-slate-200">Vimantal Gate</span>
                    <span className="font-mono text-[9px] text-slate-500 dark:text-slate-400">07:15 AM (Departed)</span>
                  </div>
                  <div className="text-center text-emerald-700 dark:text-emerald-300 font-bold">
                    <span className="block flex items-center justify-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Vimantal Chowk
                    </span>
                    <span className="font-mono text-[9px]">07:22 AM (Current)</span>
                  </div>
                  <div className="text-center text-slate-600 dark:text-slate-400">
                    <span className="block font-bold text-slate-800 dark:text-slate-200">Old Pune Naka</span>
                    <span className="font-mono text-[9px] text-slate-500 dark:text-slate-400">07:35 AM (Next)</span>
                  </div>
                  <div className="text-right text-amber-700 dark:text-amber-300 font-bold">
                    <span className="block">Campus Terminal</span>
                    <span className="font-mono text-[9px]">08:10 AM (ETA)</span>
                  </div>
                </div>
              </div>

              {/* ── 3 Telemetry Cards Row ── */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-0.5">
                {/* Card 1: BIOMETRIC AI */}
                <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 shadow-xs hover:shadow-md hover:border-emerald-500/40 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3 h-full group">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                    <ScanFace className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-300">
                      Biometric AI
                    </span>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate tracking-tight">
                      99.4% Verified
                    </p>
                  </div>
                </div>

                {/* Card 2: GPS TRACKER */}
                <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 shadow-xs hover:shadow-md hover:border-teal-500/40 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3 h-full group">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                    <Navigation className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-300">
                      GPS Tracker
                    </span>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate tracking-tight">
                      Solapur City Grid
                    </p>
                  </div>
                </div>

                {/* Card 3: BUS SEATING */}
                <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 shadow-xs hover:shadow-md hover:border-amber-500/40 hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-3 h-full group">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                    <Users className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[11px] uppercase font-bold tracking-wider text-slate-700 dark:text-slate-300">
                      Bus Seating
                    </span>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate tracking-tight">
                      42 / 50 Boarded
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* ── Enterprise University Footer ── */}
      <footer className="relative z-30 w-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 shrink-0 py-2 sm:py-2.5 text-[11px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-600 dark:text-slate-300">
          
          {/* Left: Copyright & University Info */}
          <div className="flex flex-wrap items-center gap-2 text-center sm:text-left">
            <span className="font-bold text-slate-800 dark:text-slate-200">
              VisionTrack © 2026
            </span>
            <span className="text-slate-400">•</span>
            <span>MIT Vishwaprayag University, Solapur (MIT-VPU)</span>
            <span className="text-slate-400 hidden md:inline">•</span>
            <span className="text-slate-500 dark:text-slate-400 hidden md:inline">
              Kegaon, Solapur-Pune NH-65, Maharashtra 413255
            </span>
          </div>

          {/* Right: Security, Biometrics & Build Meta */}
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>AES-256 Encrypted</span>
            </span>
            <span className="text-slate-400">•</span>
            <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
              <ScanFace className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>Face ID Attendance</span>
            </span>
            <span className="text-slate-400 hidden lg:inline">•</span>
            <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 hidden lg:inline-block">
              v2.4.0 Production
            </span>
          </div>

        </div>
      </footer>

      <PasswordRecoveryModal
        isOpen={recoveryOpen}
        onClose={() => setRecoveryOpen(false)}
        initialTab={recoveryTab}
      />

      {/* ── Parent Self-Registration Modal ── */}
      {showParentRegister && createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Register Parent Account</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Create a new Parent / Guardian account</p>
              </div>
              <button
                type="button"
                onClick={() => { setShowParentRegister(false); setRegError(null); setRegSuccess(null); }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {regSuccess ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-emerald-800 dark:text-emerald-300">{regSuccess}</p>
                </div>
                <button
                  type="button"
                  onClick={() => { setShowParentRegister(false); setRegSuccess(null); }}
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
                >
                  Go to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleParentRegister} className="space-y-3">
                {regError && (
                  <div className="flex items-start gap-2 p-3 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-700 rounded-xl text-xs text-rose-700 dark:text-rose-400">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{regError}</span>
                  </div>
                )}

                {/* Full Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={regForm.name}
                    onChange={e => setRegForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Mrs. Ananya Kulkarni"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address <span className="text-rose-500">*</span></label>
                  <input
                    type="email"
                    value={regForm.email}
                    onChange={e => setRegForm(f => ({ ...f, email: e.target.value }))}
                    placeholder="e.g. parent@example.com"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={regForm.phone}
                    onChange={e => setRegForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                  />
                </div>

                {/* Ward Student ID */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Ward Student ID <span className="text-slate-400 font-normal">(optional)</span></label>
                  <input
                    type="text"
                    value={regForm.wardStudentId}
                    onChange={e => setRegForm(f => ({ ...f, wardStudentId: e.target.value }))}
                    placeholder="e.g. MITVPU-2024-CSE-042"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Enter your child's university student ID to link the account.</p>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Password <span className="text-rose-500">*</span></label>
                  <input
                    type="password"
                    value={regForm.password}
                    onChange={e => setRegForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="At least 6 characters"
                    required
                    minLength={6}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                  />
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Confirm Password <span className="text-rose-500">*</span></label>
                  <input
                    type="password"
                    value={regForm.confirmPassword}
                    onChange={e => setRegForm(f => ({ ...f, confirmPassword: e.target.value }))}
                    placeholder="Re-enter your password"
                    required
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={regLoading}
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-70 shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {regLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Creating Account…
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      Create Parent Account
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  ScanFace,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Shield,
  Bus,
  Users,
  GraduationCap,
  ArrowRight,
  AlertCircle,
  Sparkles,
  LogOut,
  KeyRound
} from 'lucide-react';
import { useAuth, DEMO_CREDENTIALS, getRoleDefaultPath } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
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
  const [selectedPersonaTab, setSelectedPersonaTab] = useState('ALL'); // 'ALL' | 'STUDENT_PARENT' | 'ADMIN_STAFF'

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    setTimeout(() => {
      const res = login(identifier, password);
      setLoading(false);

      if (res.success) {
        const dest = location.state?.from?.pathname || getRoleDefaultPath(res.roleId);
        navigate(dest, { replace: true });
      } else {
        setError(res.message);
      }
    }, 350);
  };

  const handleQuickLogin = (roleId) => {
    setError(null);
    const res = loginAsRole(roleId);
    if (res.success) {
      const dest = location.state?.from?.pathname || getRoleDefaultPath(res.roleId);
      navigate(dest, { replace: true });
    }
  };

  const fillCredentials = (email, pass) => {
    setIdentifier(email);
    setPassword(pass);
    setError(null);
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

  const filteredPersonas = DEMO_CREDENTIALS.filter((cred) => {
    if (selectedPersonaTab === 'STUDENT_PARENT') {
      return cred.roleId === 'student' || cred.roleId === 'parent';
    }
    if (selectedPersonaTab === 'ADMIN_STAFF') {
      return cred.roleId === 'admin' || cred.roleId === 'staff';
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-200 selection:bg-blue-600 selection:text-white">
      {/* Top Right Controls (Theme Toggle) */}
      <div className="absolute top-4 right-4 z-20">
        <ThemeToggle variant="segmented" />
      </div>

      {/* Dynamic Ambient Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-blue-600/10 dark:bg-blue-600/20 rounded-full blur-[140px] pointer-events-none animate-pulse-soft" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-indigo-600/10 dark:bg-indigo-600/15 rounded-full blur-[130px] pointer-events-none animate-pulse-soft" style={{ animationDelay: '1.5s' }} />
      <div className="absolute top-10 left-10 w-[400px] h-[400px] bg-cyan-500/10 dark:bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Subtle Grid Pattern Overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: '32px 32px'
        }}
      />

      <div className="max-w-xl w-full mx-auto relative z-10 space-y-5 animate-fade-in-up">
        {/* Brand Logo & Title Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 text-white shadow-xl shadow-blue-500/30 ring-4 ring-blue-500/20 hover:scale-105 transition-transform duration-300">
            <ScanFace className="w-8 h-8 text-white" />
          </div>

          <div>
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                VisionTrack
              </h1>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/20 dark:border-blue-500/30">
                MIT-VPU
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              MIT Vishwaprayag University • Solapur, Maharashtra
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-500">
              Vision-Based Student Monitoring & Bus Tracking System
            </p>
          </div>
        </div>

        {/* If user is already authenticated, show session switcher banner */}
        {isAuthenticated && currentUser && (
          <div className="p-3 bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-500/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <div className="text-xs">
                <span className="text-blue-700 dark:text-blue-300">Signed in: </span>
                <strong className="text-slate-900 dark:text-white font-semibold">{currentUser.name}</strong> ({currentUser.label})
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(getRoleDefaultPath(currentRoleId))}
                icon={ArrowRight}
                iconPosition="right"
              >
                Go to Dashboard
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                onClick={() => logout()}
                icon={LogOut}
              >
                Sign Out
              </Button>
            </div>
          </div>
        )}

        {/* Main Authentication Card */}
        <div className="bg-white dark:bg-slate-900/90 text-slate-900 dark:text-slate-100 p-6 sm:p-8 rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 relative transition-colors duration-200">
          {/* Header */}
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4 mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                Account Authentication
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Sign in with university credentials or pick a demo persona.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-full border border-blue-200 dark:border-blue-900 shrink-0">
              <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" /> Demo Ready
            </span>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5 animate-fade-in-up">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium leading-snug">{error}</div>
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleFormSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                User ID or University Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder="e.g. admin@mitvpu.ac.in or MITVPU-2024-CSE-042"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Password
                </label>
                <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                  (Default: password123)
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full py-2.5 font-bold shadow-md shadow-blue-500/20 mt-1"
              disabled={loading}
              loading={loading}
              icon={ArrowRight}
              iconPosition="right"
            >
              {loading ? 'Authenticating...' : 'Sign In to VisionTrack'}
            </Button>
          </form>

          {/* One-Click Demo Personas Section */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> One-Click Personas
              </span>

              {/* Filter Pills */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-[10px]">
                <button
                  type="button"
                  onClick={() => setSelectedPersonaTab('ALL')}
                  className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                    selectedPersonaTab === 'ALL'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPersonaTab('STUDENT_PARENT')}
                  className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                    selectedPersonaTab === 'STUDENT_PARENT'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  Student / Parent
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPersonaTab('ADMIN_STAFF')}
                  className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                    selectedPersonaTab === 'ADMIN_STAFF'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  Admin / Staff
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredPersonas.map((cred) => {
                const RoleIcon = getRoleIcon(cred.roleId);
                return (
                  <div
                    key={cred.roleId}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-blue-50/40 dark:hover:bg-slate-800/80 hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-200 group flex items-start justify-between gap-2 shadow-xs"
                  >
                    <button
                      type="button"
                      onClick={() => handleQuickLogin(cred.roleId)}
                      className="flex items-start gap-2.5 flex-1 text-left min-w-0"
                      title={`Log in instantly as ${cred.roleLabel}`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/80 group-hover:bg-blue-600 text-blue-700 dark:text-blue-400 group-hover:text-white flex items-center justify-center shrink-0 transition-colors mt-0.5">
                        <RoleIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                          {cred.roleLabel}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-mono mt-0.5">
                          {cred.email}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => fillCredentials(cred.email, cred.password)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-100/60 dark:hover:bg-slate-700 rounded-lg transition-colors text-[10px] font-semibold flex items-center gap-1 shrink-0"
                      title="Fill form inputs"
                    >
                      <KeyRound className="w-3 h-3" />
                      <span className="hidden sm:inline">Fill</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center text-[11px] text-slate-500 dark:text-slate-500 pt-1">
          <span>MIT Vishwaprayag University • Academic Minor Project 2026</span>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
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
  CheckCircle2,
  Building2,
  Sparkles,
  Info
} from 'lucide-react';
import { useAuth, DEMO_CREDENTIALS, getRoleDefaultPath } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export function LoginPage() {
  const { isAuthenticated, currentRoleId, login, loginAsRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // If already authenticated, redirect immediately to their dashboard
  if (isAuthenticated && currentRoleId) {
    const targetPath = location.state?.from?.pathname || getRoleDefaultPath(currentRoleId);
    return <Navigate to={targetPath} replace />;
  }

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
    }, 400);
  };

  const handleQuickLogin = (roleId) => {
    setError(null);
    const res = loginAsRole(roleId);
    if (res.success) {
      const dest = location.state?.from?.pathname || getRoleDefaultPath(res.roleId);
      navigate(dest, { replace: true });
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
        return User;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none animate-pulse-soft" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none animate-pulse-soft" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2 z-10 animate-fade-in-up">
        {/* Brand Logo & Name */}
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-500/25 mb-1 hover:scale-105 transition-transform duration-200">
          <ScanFace className="w-8 h-8" />
        </div>

        <div className="flex items-center justify-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            VisionTrack
          </h1>
          <span className="text-[11px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200">
            MIT-VPU
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-500 font-medium">
          MIT Vishwaprayag University • Solapur, Maharashtra
        </p>
        <p className="text-xs text-slate-400">
          Vision-Based Student Monitoring & University Bus Tracking System
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl z-10 space-y-6 animate-fade-in-up stagger-2">
        {/* Main Login Card */}
        <div className="bg-white/90 backdrop-blur-sm py-8 px-6 sm:px-10 shadow-xl shadow-slate-200/60 rounded-3xl border border-slate-200/90 hover:shadow-2xl hover:shadow-slate-200/40 transition-shadow duration-500">
          <div className="border-b border-slate-100 pb-4 mb-6">
            <h2 className="text-lg font-bold text-slate-900">Account Authentication</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sign in with your university credentials or select a one-click persona below.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs sm:text-sm flex items-start gap-2.5 animate-in fade-in duration-150">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1 leading-snug">{error}</div>
            </div>
          )}

          {/* Credentials Form */}
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                User ID / University Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. admin@mitvpu.ac.in or student ID"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Demo password: password123"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full py-2.5 font-bold shadow-md shadow-blue-500/20 mt-2"
              disabled={loading}
              icon={ArrowRight}
              iconPosition="right"
            >
              {loading ? 'Authenticating...' : 'Sign In to VisionTrack'}
            </Button>
          </form>

          {/* Quick Demo Login Section */}
          <div className="mt-8 pt-6 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" /> One-Click Demo Personas
              </span>
              <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                Instant Access
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEMO_CREDENTIALS.map((cred) => {
                const RoleIcon = getRoleIcon(cred.roleId);
                return (
                  <button
                    key={cred.roleId}
                    type="button"
                    onClick={() => handleQuickLogin(cred.roleId)}
                    className="p-3 text-left rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 transition-all flex items-start gap-3 group bg-white shadow-xs"
                  >
                    <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center shrink-0 transition-colors text-slate-600">
                      <RoleIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                        {cred.roleLabel}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5 font-mono">
                        {cred.email}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Prototype Credentials Cheat-Sheet Info Box */}
        <div className="p-4 bg-white/80 backdrop-blur rounded-2xl border border-slate-200/90 text-xs text-slate-600 shadow-xs space-y-2">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <Info className="w-4 h-4 text-blue-600 shrink-0" />
            <span>Evaluation Account Credentials (Sample)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono text-slate-500 pt-1">
            <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-800 font-bold block">Admin:</span>
              <span>admin@mitvpu.ac.in</span> / <span>password123</span>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-800 font-bold block">Staff:</span>
              <span>transport@mitvpu.ac.in</span> / <span>password123</span>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-800 font-bold block">Parent:</span>
              <span>ananya.kulkarni@example.com</span> / <span>password123</span>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-slate-800 font-bold block">Student:</span>
              <span>MITVPU-2024-CSE-042</span> / <span>password123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

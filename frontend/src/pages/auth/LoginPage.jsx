import React, { useState, useEffect, useCallback } from 'react';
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
  ArrowLeft,
  AlertCircle,
  Sparkles,
  LogOut,
  KeyRound,
  Radio,
  MapPin,
  Cpu
} from 'lucide-react';
import { useAuth, DEMO_CREDENTIALS, getRoleDefaultPath } from '../../context/AuthContext';
import { Button } from '../../components/common/Button';

export function LoginPage() {
  const { isAuthenticated, currentUser, currentRoleId, login, loginAsRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showAuthCard, setShowAuthCard] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedPersonaTab, setSelectedPersonaTab] = useState('ALL');
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Subtle mouse-tracking parallax for the luminous eclipse orb
  const handleMouseMove = useCallback((e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 24;
    const y = (e.clientY / window.innerHeight - 0.5) * 24;
    setMousePos({ x, y });
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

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
    setShowAuthCard(true);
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
    <div className="min-h-screen bg-[#070518] text-white flex flex-col justify-between relative overflow-hidden selection:bg-violet-500 selection:text-white">
      {/* ── Cosmic Atmosphere Backdrop (Inspired by Neon Eclipse) ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 95% 85% at 72% 48%, rgba(99, 102, 241, 0.52) 0%, rgba(67, 56, 202, 0.32) 38%, rgba(19, 10, 48, 0.92) 74%, #060412 100%)',
        }}
      />

      {/* Left deep shadow nebula */}
      <div
        className="absolute -left-32 top-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full blur-[130px] pointer-events-none opacity-65"
        style={{ background: 'radial-gradient(circle, rgba(76, 29, 149, 0.55) 0%, transparent 70%)' }}
      />

      {/* Right radiant violet-periwinkle atmospheric glow */}
      <div
        className="absolute -right-24 top-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full blur-[120px] pointer-events-none opacity-75"
        style={{ background: 'radial-gradient(circle, rgba(129, 140, 248, 0.65) 0%, rgba(124, 58, 237, 0.25) 55%, transparent 75%)' }}
      />

      {/* Fine Cosmic Architectural Grid */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* ── Centerpiece Luminous Neon Eclipse Orb ── */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <div
          className="relative flex items-center justify-center transition-transform duration-700 ease-out"
          style={{
            transform: `translate3d(${mousePos.x * -0.7}px, ${mousePos.y * -0.7}px, 0)`,
          }}
        >
          {/* Outer atmospheric halo */}
          <div className="absolute w-[620px] h-[620px] sm:w-[820px] sm:h-[820px] rounded-full bg-gradient-to-tr from-violet-700/20 via-indigo-500/20 to-white/20 blur-[70px] animate-pulse-soft" />

          {/* Outer Orbital Transit Ring (Slow clockwise spin with glowing nodes) */}
          <div className="absolute w-[520px] h-[520px] sm:w-[710px] sm:h-[710px] rounded-full border border-white/[0.08] animate-orbit-slow">
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-white shadow-[0_0_16px_4px_rgba(196,181,253,0.95)]" />
            <span className="absolute bottom-14 right-10 w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_14px_3px_rgba(103,232,249,0.9)]" />
          </div>

          {/* Secondary Dashed Telemetry Ring (Slow reverse spin) */}
          <div className="absolute w-[460px] h-[460px] sm:w-[640px] sm:h-[640px] rounded-full border border-dashed border-violet-300/[0.14] animate-orbit-reverse">
            <span className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 rounded-full bg-violet-300 shadow-[0_0_12px_3px_rgba(167,139,250,0.95)]" />
          </div>

          {/* Main Luminous Eclipse Sphere */}
          <div className="w-[380px] h-[380px] sm:w-[570px] sm:h-[570px] lg:w-[640px] lg:h-[640px] eclipse-sphere animate-eclipse-breathe">
            <div className="eclipse-rim-flare" />
          </div>
        </div>
      </div>

      {/* ── Top Floating Navigation Bar ── */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-8 pt-5 sm:pt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-500 to-purple-400 flex items-center justify-center text-white shadow-violet-glow ring-1 ring-white/25">
            <ScanFace className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-bold tracking-tight text-white">VisionTrack</span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/10 text-violet-200 px-2 py-0.5 rounded-full border border-white/15 backdrop-blur-md">
                MIT-VPU
              </span>
            </div>
            <p className="text-[11px] text-indigo-200/70 hidden sm:block">
              MIT Vishwaprayag University • Solapur
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.12] backdrop-blur-xl text-[11px] text-indigo-100/90">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-pulse" />
            <span className="font-medium">4 Solapur Corridors</span>
            <span className="text-white/25">•</span>
            <span className="text-violet-200 font-mono">AI Face ID Ready</span>
          </div>
        </div>
      </header>

      {/* ── Center Interactive Stage ── */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8">
        {/* Already Authenticated Banner */}
        {isAuthenticated && currentUser && (
          <div className="w-full max-w-xl mb-6 p-3.5 bg-obsidian-900/75 border border-violet-400/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 backdrop-blur-2xl shadow-glass animate-fade-in-up">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-pulse" />
              <div className="text-xs">
                <span className="text-indigo-200/80">Active session: </span>
                <strong className="text-white font-semibold">{currentUser.name}</strong>{' '}
                <span className="text-violet-300">({currentUser.label})</span>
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
                Dashboard
              </Button>
              <button
                type="button"
                onClick={() => logout()}
                className="px-2.5 py-1.5 rounded-full text-xs font-semibold text-rose-300 hover:text-white hover:bg-rose-500/20 transition-colors flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        )}

        {!showAuthCard ? (
          /* ── STAGE 1: Luminous Neon Eclipse Hero (Directly Inspired by Reference Image 1) ── */
          <div className="w-full max-w-2xl mx-auto text-center space-y-6 animate-fade-in-up">
            {/* Subtle Kicker */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.07] border border-white/[0.15] backdrop-blur-xl text-xs font-medium text-indigo-100 shadow-lg">
              <Sparkles className="w-3.5 h-3.5 text-violet-300" />
              <span>Vision-Based Student Monitoring & Smart Transit</span>
            </div>

            {/* Centered Display Typography */}
            <div className="space-y-2.5">
              <p className="text-sm sm:text-base font-normal text-indigo-100/90 tracking-wide">
                Real-time GPS Telemetry & Biometric Boarding
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] text-white leading-[1.08] drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
                Tracking every route,{' '}
                <span className="bg-gradient-to-r from-white via-violet-200 to-indigo-200 bg-clip-text text-transparent">
                  protecting every ride.
                </span>
              </h1>
            </div>

            {/* Signature Neon-Bordered Eclipse Button ("Let's hit the road") */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => setShowAuthCard(true)}
                className="group relative inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-white bg-obsidian-950/65 hover:bg-violet-600/35 border border-indigo-300/75 hover:border-white shadow-[0_0_28px_rgba(129,140,248,0.45),inset_0_0_16px_rgba(139,92,246,0.28)] hover:shadow-[0_0_40px_rgba(167,139,250,0.75)] backdrop-blur-xl transition-all duration-300 active:scale-[0.98]"
              >
                <span>Let&apos;s hit the road</span>
                <ArrowRight className="w-4 h-4 text-violet-200 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-xs sm:text-sm font-medium text-indigo-100/90 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] backdrop-blur-xl transition-all duration-200"
              >
                <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span>Instant Admin Preview</span>
              </button>
            </div>

            {/* Quick-Launch Role Pills floating cleanly beneath the Eclipse CTA */}
            <div className="pt-5">
              <p className="text-[11px] uppercase tracking-[0.16em] text-indigo-200/65 font-semibold mb-3">
                Or jump straight in as a Demo Persona
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {DEMO_CREDENTIALS.map((cred) => {
                  const RoleIcon = getRoleIcon(cred.roleId);
                  return (
                    <button
                      key={cred.roleId}
                      type="button"
                      onClick={() => handleQuickLogin(cred.roleId)}
                      className="group flex items-center gap-2 px-4 py-2 rounded-full bg-obsidian-950/60 hover:bg-violet-600/30 border border-white/[0.12] hover:border-violet-300/50 backdrop-blur-xl text-xs font-semibold text-indigo-100 hover:text-white transition-all duration-200 hover:-translate-y-0.5 shadow-lg"
                    >
                      <RoleIcon className="w-3.5 h-3.5 text-violet-300 group-hover:text-white transition-colors" />
                      <span>{cred.roleLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* ── STAGE 2: Obsidian Glass Sign-In Portal Framed by the Neon Eclipse ── */
          <div className="w-full max-w-lg mx-auto animate-scale-in">
            <div className="relative rounded-3xl bg-[#0a081d]/82 backdrop-blur-2xl border border-white/[0.14] shadow-[0_24px_70px_-10px_rgba(0,0,0,0.8),0_0_40px_-8px_rgba(124,58,237,0.35),inset_0_1px_0_rgba(255,255,255,0.14)] p-6 sm:p-8 overflow-hidden">
              {/* Top specular light sheen */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-violet-500/15 to-transparent" />

              {/* Header */}
              <div className="relative flex items-start justify-between gap-3 pb-5 mb-5 border-b border-white/[0.08]">
                <div>
                  <button
                    type="button"
                    onClick={() => setShowAuthCard(false)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-300 hover:text-white mb-2 transition-colors"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Eclipse View
                  </button>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    Sign in to VisionTrack
                  </h2>
                  <p className="text-xs text-indigo-200/70 mt-1">
                    Enter your MIT-VPU credentials or choose a one-click demo role.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-200 bg-violet-500/20 px-2.5 py-1 rounded-full border border-violet-400/30 shrink-0">
                  <Sparkles className="w-3 h-3 text-violet-300" /> Demo Ready
                </span>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="relative mb-4 p-3 bg-rose-500/15 border border-rose-400/30 rounded-xl text-rose-200 text-xs flex items-start gap-2.5 animate-fade-in-up">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div className="flex-1 font-medium leading-snug">{error}</div>
                </div>
              )}

              {/* Credentials Form */}
              <form onSubmit={handleFormSubmit} className="relative space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-indigo-200/80 uppercase tracking-wider mb-1.5">
                    User ID or University Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-300/60" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. admin@mitvpu.ac.in or MITVPU-2024-CSE-042"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-white/[0.05] border border-white/[0.12] rounded-xl text-xs sm:text-sm text-white placeholder-indigo-200/40 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-400/70 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-semibold text-indigo-200/80 uppercase tracking-wider">
                      Password
                    </label>
                    <span className="text-[11px] text-indigo-300/60 font-mono">
                      Default: password123
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-300/60" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-white/[0.05] border border-white/[0.12] rounded-xl text-xs sm:text-sm text-white placeholder-indigo-200/40 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-400/70 transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-300/60 hover:text-white p-1 transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full mt-1"
                  disabled={loading}
                  loading={loading}
                  icon={ArrowRight}
                  iconPosition="right"
                >
                  {loading ? 'Authenticating...' : 'Sign In to VisionTrack'}
                </Button>
              </form>

              {/* One-Click Demo Personas */}
              <div className="relative mt-6 pt-5 border-t border-white/[0.08] space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-200/80 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-violet-400" /> One-Click Personas
                  </span>

                  <div className="flex items-center gap-1 bg-white/[0.06] border border-white/[0.08] p-0.5 rounded-full text-[10px]">
                    {[
                      { id: 'ALL', label: 'All' },
                      { id: 'STUDENT_PARENT', label: 'Student / Parent' },
                      { id: 'ADMIN_STAFF', label: 'Admin / Staff' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSelectedPersonaTab(tab.id)}
                        className={`px-2.5 py-0.5 rounded-full font-semibold transition-all ${
                          selectedPersonaTab === tab.id
                            ? 'bg-violet-600 text-white shadow-sm'
                            : 'text-indigo-200/70 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {filteredPersonas.map((cred) => {
                    const RoleIcon = getRoleIcon(cred.roleId);
                    return (
                      <div
                        key={cred.roleId}
                        className="p-2.5 rounded-xl border border-white/[0.09] bg-white/[0.04] hover:bg-violet-500/15 hover:border-violet-400/45 transition-all duration-200 group flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => handleQuickLogin(cred.roleId)}
                          className="flex items-center gap-2.5 flex-1 text-left min-w-0"
                          title={`Log in instantly as ${cred.roleLabel}`}
                        >
                          <div className="w-8 h-8 rounded-lg bg-violet-500/20 group-hover:bg-violet-600 text-violet-300 group-hover:text-white border border-violet-400/25 flex items-center justify-center shrink-0 transition-colors">
                            <RoleIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-white group-hover:text-violet-200 transition-colors">
                              {cred.roleLabel}
                            </p>
                            <p className="text-[10px] text-indigo-200/60 truncate font-mono">
                              {cred.email}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => fillCredentials(cred.email, cred.password)}
                          className="p-1.5 text-indigo-200/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors text-[10px] font-semibold flex items-center gap-1 shrink-0"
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
          </div>
        )}
      </main>

      {/* ── Bottom Telemetry Strip ── */}
      <footer className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-8 pb-5 pt-2 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-indigo-200/55">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-violet-300/80" />
            Solapur Transit Grid
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-violet-300/80" />
            Biometric Edge Prototype
          </span>
        </div>
        <span>MIT Vishwaprayag University • Minor Project 2026</span>
      </footer>
    </div>
  );
}

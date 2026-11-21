import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  KeyRound,
  ShieldCheck,
  HelpCircle,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  IdCard,
  RefreshCw,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function PasswordRecoveryModal({ isOpen, onClose, initialTab = 'change' }) {
  const {
    isAuthenticated,
    currentUser,
    currentRoleId,
    changePassword,
    requestPasswordReset,
    getPasswordResetRequests,
    adminResetPassword
  } = useAuth();

  const [activeTab, setActiveTab] = useState(initialTab);

  // Change Password form state
  const [cpIdentifier, setCpIdentifier] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Forgot Password (Admin Assistance) form state
  const [fpIdentifier, setFpIdentifier] = useState('');
  const [fpReason, setFpReason] = useState('');

  // Admin Assistance Panel state
  const [resetRequests, setResetRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState('');
  const [adminTargetIdentifier, setAdminTargetIdentifier] = useState('');
  const [adminNewPassword, setAdminNewPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [adminNote, setAdminNote] = useState('');

  // Shared UI status state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const isAdmin = isAuthenticated && currentRoleId === 'admin';

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setError(null);
    setSuccess(null);

    if (isAuthenticated && currentUser) {
      const defaultId = currentUser.studentId || currentUser.email || currentUser.username || '';
      setCpIdentifier(defaultId);
    } else {
      setCpIdentifier('');
    }
  }, [isOpen, initialTab, isAuthenticated, currentUser]);

  const loadRequests = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingRequests(true);
    const res = await getPasswordResetRequests();
    setLoadingRequests(false);
    if (res.success && Array.isArray(res.data?.requests)) {
      setResetRequests(res.data.requests);
    } else if (!res.success) {
      setError(res.message || 'Failed to load password assistance requests.');
    }
  }, [isAdmin, getPasswordResetRequests]);

  useEffect(() => {
    if (isOpen && activeTab === 'admin' && isAdmin) {
      loadRequests();
    }
  }, [isOpen, activeTab, isAdmin, loadRequests]);

  if (!isOpen) return null;

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError(null);
    setSuccess(null);
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!cpIdentifier.trim()) {
      setError('Please enter your User ID, Student ID, or Email.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    setSubmitting(true);
    const res = await changePassword({
      identifier: cpIdentifier,
      currentPassword,
      newPassword,
      confirmPassword
    });
    setSubmitting(false);

    if (res.success) {
      setSuccess(res.message || 'Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setError(res.message || 'Failed to change password.');
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!fpIdentifier.trim()) {
      setError('Please enter your User ID, Student ID, or Email.');
      return;
    }

    setSubmitting(true);
    const res = await requestPasswordReset({
      identifier: fpIdentifier,
      reason: fpReason
    });
    setSubmitting(false);

    if (res.success) {
      setSuccess(
        res.message ||
          'Assistance request submitted. Please contact the Transport Administrator to verify your identity and complete the password reset.'
      );
      setFpIdentifier('');
      setFpReason('');
    } else {
      setError(res.message || 'Could not submit password assistance request.');
    }
  };

  const handleAdminResetSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedRequestId && !adminTargetIdentifier.trim()) {
      setError('Select a pending request or enter the target User ID / Student ID / Email.');
      return;
    }
    if (adminNewPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (adminNewPassword !== adminConfirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    setSubmitting(true);
    const res = await adminResetPassword({
      requestId: selectedRequestId || undefined,
      identifier: selectedRequestId ? undefined : adminTargetIdentifier,
      newPassword: adminNewPassword,
      confirmPassword: adminConfirmPassword,
      adminNote
    });
    setSubmitting(false);

    if (res.success) {
      setSuccess(res.message || 'User password has been securely reset.');
      setSelectedRequestId('');
      setAdminTargetIdentifier('');
      setAdminNewPassword('');
      setAdminConfirmPassword('');
      setAdminNote('');
      loadRequests();
    } else {
      setError(res.message || 'Failed to reset user password.');
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-hidden">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[calc(100dvh-32px)] overflow-hidden">
        {/* Header */}
        <div className="shrink-0 p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/90 dark:bg-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Password Reset &amp; Recovery
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                VisionTrack Account Security • MongoDB Verified
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="shrink-0 px-4 pt-3 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5 bg-white dark:bg-slate-900">
          <button
            type="button"
            onClick={() => switchTab('change')}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'change'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Change Password</span>
          </button>

          <button
            type="button"
            onClick={() => switchTab('forgot')}
            className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'forgot'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Forgot Password</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => switchTab('admin')}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                activeTab === 'admin'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Reset</span>
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/15 border border-rose-400/30 rounded-xl text-rose-800 dark:text-rose-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium leading-snug">{error}</div>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-500/15 border border-emerald-400/30 rounded-xl text-emerald-800 dark:text-emerald-200 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium leading-snug">{success}</div>
            </div>
          )}

          {/* TAB 1: CHANGE PASSWORD */}
          {activeTab === 'change' && (
            <form onSubmit={handleChangePasswordSubmit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  User ID / Student ID / Email
                </label>
                <div className="relative">
                  <IdCard className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    readOnly={isAuthenticated && !isAdmin}
                    placeholder="e.g. MITVPU-2024-CSE-042 or user@mitvpu.ac.in"
                    value={cpIdentifier}
                    onChange={(e) => setCpIdentifier(e.target.value)}
                    className={`w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 ${
                      isAuthenticated && !isAdmin ? 'opacity-80 cursor-not-allowed' : ''
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showCurrent ? 'text' : 'password'}
                    required
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full pl-9 pr-9 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1"
                  >
                    {showCurrent ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-9 pr-9 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1"
                  >
                    {showNew ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-9 pr-9 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1"
                  >
                    {showConfirm ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-md transition-all disabled:opacity-70"
              >
                {submitting ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          )}

          {/* TAB 2: FORGOT PASSWORD (ADMIN-ASSISTED RECOVERY) */}
          {activeTab === 'forgot' && (
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-3">
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                <strong>Admin-Assisted Password Recovery:</strong> For campus security, accounts cannot be reset using only a Student ID or email. Submit your identification below so the Transport Administrator can verify your identity and securely reset your password.
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  User ID / Student ID / Email
                </label>
                <div className="relative">
                  <IdCard className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. MITVPU-2024-CSE-042 or email@mitvpu.ac.in"
                    value={fpIdentifier}
                    onChange={(e) => setFpIdentifier(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                  Verification Note / Reason (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Forgot password, will verify university ID card at Transport Office"
                  value={fpReason}
                  onChange={(e) => setFpReason(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-md transition-all disabled:opacity-70"
              >
                {submitting ? 'Submitting Request...' : 'Submit Admin Assistance Request'}
              </button>
            </form>
          )}

          {/* TAB 3: ADMIN RESET PANEL */}
          {activeTab === 'admin' && isAdmin && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Password Assistance Requests ({resetRequests.filter((r) => r.status === 'pending').length} Pending)
                  </h4>
                  <button
                    type="button"
                    onClick={loadRequests}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    <RefreshCw className={`w-3 h-3 ${loadingRequests ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
                  {resetRequests.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                      No password assistance requests found.
                    </div>
                  ) : (
                    resetRequests.map((reqItem) => {
                      const isSelected = selectedRequestId === reqItem._id;
                      return (
                        <button
                          key={reqItem._id}
                          type="button"
                          onClick={() => {
                            if (reqItem.status === 'pending') {
                              setSelectedRequestId(reqItem._id);
                              setAdminTargetIdentifier(reqItem.userEmail || reqItem.identifier);
                            }
                          }}
                          className={`w-full text-left p-2.5 text-xs flex items-center justify-between gap-2 transition-colors ${
                            isSelected
                              ? 'bg-emerald-50 dark:bg-emerald-950/50'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate">
                              {reqItem.userName || reqItem.user?.name}{' '}
                              <span className="font-normal text-slate-500">({reqItem.userRole})</span>
                            </p>
                            <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate">
                              {reqItem.studentId || reqItem.userEmail || reqItem.identifier}
                            </p>
                            {reqItem.reason && (
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {reqItem.reason}
                              </p>
                            )}
                          </div>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              reqItem.status === 'pending'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                            }`}
                          >
                            {reqItem.status}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <form onSubmit={handleAdminResetSubmit} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>Reset Verified User Password</span>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Target User ID / Student ID / Email
                  </label>
                  <input
                    type="text"
                    required={!selectedRequestId}
                    placeholder="Select a pending request above or enter identifier"
                    value={adminTargetIdentifier}
                    onChange={(e) => {
                      setSelectedRequestId('');
                      setAdminTargetIdentifier(e.target.value);
                    }}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Min 6 characters"
                      value={adminNewPassword}
                      onChange={(e) => setAdminNewPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Re-enter password"
                      value={adminConfirmPassword}
                      onChange={(e) => setAdminConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Identity Verification Note (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Verified university ID card in person"
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 shadow-md transition-all disabled:opacity-70"
                >
                  {submitting ? 'Resetting Password...' : 'Confirm & Save New Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

import React, { useState, useEffect } from 'react';
import {
  Settings,
  Shield,
  Bell,
  Camera,
  Cpu,
  Save,
  Info,
  RotateCcw,
  CheckCircle2,
  Building2,
  BookOpen,
  Bus,
  Radio,
  Sliders,
  Palette,
  Check,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { ThemeToggle } from '../../components/common/ThemeToggle';
import { UNIVERSITY_INFO } from '../../data/mockData';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const DEFAULT_SETTINGS = {
  // 1. University Information
  universityName: 'MIT Vishwaprayag University',
  universityShortName: 'MIT-VPU',
  campusCity: 'Solapur, Maharashtra',
  campusTerminalStop: 'MIT-VPU Campus',
  academicSession: '2026-2027 (Semester I)',

  // 2. Academic Programs
  defaultUgDuration: '4',
  defaultPgDuration: '2',
  autoAssignDepartments: true,
  requireSpecialization: true,

  // 3. Transport Configuration
  fleetOperatingHours: '06:30 AM – 07:30 PM',
  defaultBusCapacity: 50,
  duplicateTripPrevention: true,
  allowManualPassFallback: true,

  // 4. Notification Preferences
  parentPushNotifications: true,
  delayAlertThresholdMinutes: 5,
  arrivalNotificationsEnabled: true,
  dailyCoordinatorDigest: true,

  // 5. GPS Demonstration Settings
  gpsUpdateFrequency: '1.0',
  simulatedSpeedKmH: '38',
  mapZoomLevel: 13,
  solapurCorridorLoop: true,

  // 6. Biometric Demonstration Settings
  minFaceConfidence: 92.0,
  enableFingerprintFallback: true,
  cameraSimulatedLatency: '0.18',
  unregisteredFaceAlert: true,

  // 7. User Interface Preferences
  tableDensity: 'standard', // 'compact' | 'standard'
  showDemoNoticeBanners: true,
  enablePulseAnimations: true,
  defaultRoleView: 'admin'
};

export function SystemSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('university');
  const [feedback, setFeedback] = useState(null);

  // Fetch persisted settings from MongoDB
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('visiontrack_token');
        const res = await fetch(`${API_BASE}/settings`, {
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        });
        if (res.ok) {
          const json = await res.json();
          if (json.data) {
            setSettings({ ...DEFAULT_SETTINGS, ...json.data });
          }
        }
      } catch (e) {
        console.warn('Could not load settings from backend', e);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleInputChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const token = localStorage.getItem('visiontrack_token');
      const res = await fetch(`${API_BASE}/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(settings)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed saving settings');

      if (json.data) {
        setSettings({ ...DEFAULT_SETTINGS, ...json.data });
      }
      setFeedback({
        type: 'success',
        message: 'System settings successfully saved and persisted to MongoDB.'
      });
      setTimeout(() => setFeedback(null), 4000);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Failed saving settings to MongoDB.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (confirm('Reset all settings back to factory defaults in MongoDB?')) {
      try {
        const token = localStorage.getItem('visiontrack_token');
        const res = await fetch(`${API_BASE}/settings/reset`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          }
        });
        const json = await res.json();
        if (json.data) {
          setSettings({ ...DEFAULT_SETTINGS, ...json.data });
        } else {
          setSettings(DEFAULT_SETTINGS);
        }
        setFeedback({
          type: 'success',
          message: 'All settings have been restored to initial defaults in MongoDB.'
        });
        setTimeout(() => setFeedback(null), 4000);
      } catch (err) {
        setFeedback({
          type: 'error',
          message: 'Failed to reset settings.'
        });
      }
    }
  };

  const SECTIONS = [
    { id: 'university', label: 'University Information', icon: Building2 },
    { id: 'academic', label: 'Academic Programs', icon: BookOpen },
    { id: 'transport', label: 'Transport Configuration', icon: Bus },
    { id: 'notifications', label: 'Notification Preferences', icon: Bell },
    { id: 'gps', label: 'GPS Demonstration Settings', icon: Radio },
    { id: 'biometrics', label: 'Biometric Demonstration', icon: Camera },
    { id: 'ui', label: 'User Interface Preferences', icon: Palette },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/40">
              MIT Vishwaprayag University System Preferences
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            System Settings & Prototype Configuration
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Configure simulated face recognition thresholds, GPS telemetry intervals, and prototype notification policies.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" icon={RotateCcw} onClick={handleReset}>
            Reset Defaults
          </Button>
          <Button variant="primary" size="sm" icon={Save} onClick={handleSave}>
            Save Settings
          </Button>
        </div>
      </div>

      {/* Prototype Clarification Banner */}
      <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/20 rounded-2xl border border-emerald-200 dark:border-emerald-800/40 text-emerald-950 dark:text-emerald-200 flex items-start gap-3 text-xs sm:text-sm">
        <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-emerald-950 dark:text-emerald-100">Demonstration Prototype Notice</p>
          <p className="text-emerald-800 dark:text-emerald-300 text-xs leading-relaxed">
            Settings saved here persist inside this browser instance to calibrate prototype parameters (e.g. AI confidence levels, GPS ping intervals, notification alerts). They do not configure physical edge cameras or hardware GPS units.
          </p>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between animate-in fade-in duration-150 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="font-bold text-xs underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Settings Layout: Left Nav Tabs, Right Section Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Navigation Tabs (4 cols on lg) */}
        <div className="lg:col-span-4 space-y-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs space-y-1">
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeTab === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveTab(sec.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                  <span className="truncate">{sec.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Container (8 cols on lg) */}
        <div className="lg:col-span-8">
          <Card className="p-6">
            <form onSubmit={handleSave} className="space-y-6">
              {/* SECTION 1: University Information */}
              {activeTab === 'university' && (
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">University Information</h3>
                    <p className="text-xs text-slate-500">Official institutional identity and campus geolocation reference</p>
                  </div>

                  <div className="space-y-3 text-xs sm:text-sm">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">University Name</label>
                      <input
                        type="text"
                        value={settings.universityName}
                        onChange={(e) => handleInputChange('universityName', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Abbreviation</label>
                        <input
                          type="text"
                          value={settings.universityShortName}
                          onChange={(e) => handleInputChange('universityShortName', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Campus City</label>
                        <input
                          type="text"
                          value={settings.campusCity}
                          onChange={(e) => handleInputChange('campusCity', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Central Terminal Hub</label>
                      <input
                        type="text"
                        value={settings.campusTerminalStop}
                        onChange={(e) => handleInputChange('campusTerminalStop', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Active Academic Session</label>
                      <input
                        type="text"
                        value={settings.academicSession}
                        onChange={(e) => handleInputChange('academicSession', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: Academic Programs */}
              {activeTab === 'academic' && (
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">Academic Program Policies</h3>
                    <p className="text-xs text-slate-500">Degree structure constraints across Computing, Business, Design, and Pharmacy</p>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Default UG Duration (Years)</label>
                        <input
                          type="number"
                          min={3}
                          max={5}
                          value={settings.defaultUgDuration}
                          onChange={(e) => handleInputChange('defaultUgDuration', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Default PG Duration (Years)</label>
                        <input
                          type="number"
                          min={1}
                          max={3}
                          value={settings.defaultPgDuration}
                          onChange={(e) => handleInputChange('defaultPgDuration', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Auto-Link Department by Course</p>
                        <p className="text-[11px] text-slate-500">Automatically map selected program to one of 4 university schools</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.autoAssignDepartments}
                        onChange={(e) => handleInputChange('autoAssignDepartments', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Require Program Specialization</p>
                        <p className="text-[11px] text-slate-500">Prompt for specialized track during new student registration</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.requireSpecialization}
                        onChange={(e) => handleInputChange('requireSpecialization', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 3: Transport Configuration */}
              {activeTab === 'transport' && (
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">Transport Fleet Configuration</h3>
                    <p className="text-xs text-slate-500">Bus dispatch hours, passenger limits, and trip policies</p>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Daily Transit Window</label>
                        <input
                          type="text"
                          value={settings.fleetOperatingHours}
                          onChange={(e) => handleInputChange('fleetOperatingHours', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Default Bus Capacity</label>
                        <input
                          type="number"
                          value={settings.defaultBusCapacity}
                          onChange={(e) => handleInputChange('defaultBusCapacity', parseInt(e.target.value) || 50)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Duplicate Trip Boarding Prevention</p>
                        <p className="text-[11px] text-slate-500">Block duplicate scans for students already marked onboard for the active trip</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.duplicateTripPrevention}
                        onChange={(e) => handleInputChange('duplicateTripPrevention', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Allow Manual Verification Fallback</p>
                        <p className="text-[11px] text-slate-500">Permit attendants to log student pass manually if camera scan fails</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.allowManualPassFallback}
                        onChange={(e) => handleInputChange('allowManualPassFallback', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 4: Notification Preferences */}
              {activeTab === 'notifications' && (
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">Notification Preferences</h3>
                    <p className="text-xs text-slate-500">Dispatch triggers for student boarding, drop-off, and traffic delays</p>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm">
                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Parent Push / SMS Alerts</p>
                        <p className="text-[11px] text-slate-500">Simulate instant alert upon student boarding & campus arrival</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.parentPushNotifications}
                        onChange={(e) => handleInputChange('parentPushNotifications', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Congestion & Delay Warning Threshold (Minutes)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={settings.delayAlertThresholdMinutes}
                        onChange={(e) => handleInputChange('delayAlertThresholdMinutes', parseInt(e.target.value) || 5)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                      />
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">Dispatches notification when bus telemetry exceeds scheduled ETA</p>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Campus Arrival Notice to Coordinator</p>
                        <p className="text-[11px] text-slate-500">Notify dispatch office when all route buses reach campus terminal</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.arrivalNotificationsEnabled}
                        onChange={(e) => handleInputChange('arrivalNotificationsEnabled', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 5: GPS Demonstration Settings */}
              {activeTab === 'gps' && (
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">GPS Demonstration Parameters</h3>
                    <p className="text-xs text-slate-500">OpenStreetMap simulation loop and telemetry ping frequency</p>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Simulated GPS Ping Interval (Seconds)</label>
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          max="10"
                          value={settings.gpsUpdateFrequency}
                          onChange={(e) => handleInputChange('gpsUpdateFrequency', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-slate-700 mb-1">Simulated Cruise Speed (km/h)</label>
                        <input
                          type="number"
                          min="10"
                          max="60"
                          value={settings.simulatedSpeedKmH}
                          onChange={(e) => handleInputChange('simulatedSpeedKmH', e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Solapur Corridor Continuous Simulation</p>
                        <p className="text-[11px] text-slate-500">Smooth animated bus progression along Solapur municipal coordinates</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.solapurCorridorLoop}
                        onChange={(e) => handleInputChange('solapurCorridorLoop', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 6: Biometric Demonstration Settings */}
              {activeTab === 'biometrics' && (
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">Biometric Demonstration Engine</h3>
                    <p className="text-xs text-slate-500">Thresholds for simulated face recognition and fingerprint fallback</p>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="font-semibold text-slate-700 dark:text-slate-300">Minimum AI Match Confidence (%)</label>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{settings.minFaceConfidence}%</span>
                      </div>
                      <input
                        type="range"
                        min="75"
                        max="99"
                        step="0.5"
                        value={settings.minFaceConfidence}
                        onChange={(e) => handleInputChange('minFaceConfidence', parseFloat(e.target.value))}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                        Scans beneath this threshold simulate a fallback request for fingerprint or student ID card
                      </p>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Allow Fingerprint Biometric Fallback</p>
                        <p className="text-[11px] text-slate-500">Enable optional secondary fingerprint sensor simulation</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.enableFingerprintFallback}
                        onChange={(e) => handleInputChange('enableFingerprintFallback', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Unregistered Face Audio/Visual Alarm</p>
                        <p className="text-[11px] text-slate-500">Display prominent warning card when unrecognized face is scanned</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.unregisteredFaceAlert}
                        onChange={(e) => handleInputChange('unregisteredFaceAlert', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 7: User Interface Preferences */}
              {activeTab === 'ui' && (
                <div className="space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-base font-bold text-slate-900">User Interface Preferences</h3>
                    <p className="text-xs text-slate-500">Display density, demo watermarks, and animation behaviors</p>
                  </div>

                  <div className="space-y-4 text-xs sm:text-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-100 dark:border-slate-800">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">System Color Theme</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Choose Light, Dark, or automatically match your System OS preference</p>
                      </div>
                      <ThemeToggle variant="segmented" />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Show Demonstration Mode Watermarks</p>
                        <p className="text-[11px] text-slate-500">Display clear (Demo/Sample) badges on telemetry and statistical cards</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.showDemoNoticeBanners}
                        onChange={(e) => handleInputChange('showDemoNoticeBanners', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div>
                        <p className="font-semibold text-slate-800">Enable Pulse & Radar Animations</p>
                        <p className="text-[11px] text-slate-500">Show subtle pulsing indicators on active buses and scanning terminals</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.enablePulseAnimations}
                        onChange={(e) => handleInputChange('enablePulseAnimations', e.target.checked)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 rounded"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Default View Density</label>
                      <select
                        value={settings.tableDensity}
                        onChange={(e) => handleInputChange('tableDensity', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs sm:text-sm"
                      >
                        <option value="standard">Standard (Spacious SaaS Dashboard)</option>
                        <option value="compact">Compact (High-Density Operational Table)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons at bottom of card */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-600 dark:text-slate-400">
                  Settings auto-save to browser storage on save action
                </span>

                <div className="flex items-center gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={handleReset}>
                    Reset
                  </Button>
                  <Button type="submit" variant="primary" size="sm" icon={Save}>
                    Save Settings
                  </Button>
                </div>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

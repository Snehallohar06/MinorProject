import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'system', unique: true },
    universityName: { type: String, default: 'MIT Vishwaprayag University' },
    universityShortName: { type: String, default: 'MIT-VPU' },
    campusCity: { type: String, default: 'Solapur, Maharashtra' },
    campusTerminalStop: { type: String, default: 'MIT-VPU Campus' },
    academicSession: { type: String, default: '2026-2027 (Semester I)' },
    defaultUgDuration: { type: String, default: '4' },
    defaultPgDuration: { type: String, default: '2' },
    autoAssignDepartments: { type: Boolean, default: true },
    requireSpecialization: { type: Boolean, default: true },
    fleetOperatingHours: { type: String, default: '06:30 AM - 07:30 PM' },
    defaultBusCapacity: { type: Number, default: 50 },
    duplicateTripPrevention: { type: Boolean, default: true },
    allowManualPassFallback: { type: Boolean, default: true },
    parentPushNotifications: { type: Boolean, default: true },
    delayAlertThresholdMinutes: { type: Number, default: 5 },
    arrivalNotificationsEnabled: { type: Boolean, default: true },
    dailyCoordinatorDigest: { type: Boolean, default: true },
    gpsUpdateFrequency: { type: String, default: '1.0' },
    simulatedSpeedKmH: { type: String, default: '38' },
    mapZoomLevel: { type: Number, default: 13 },
    solapurCorridorLoop: { type: Boolean, default: true },
    minFaceConfidence: { type: Number, default: 92.0 },
    enableFingerprintFallback: { type: Boolean, default: true },
    cameraSimulatedLatency: { type: String, default: '0.18' },
    unregisteredFaceAlert: { type: Boolean, default: true },
    tableDensity: { type: String, default: 'standard' },
    showDemoNoticeBanners: { type: Boolean, default: true },
    enablePulseAnimations: { type: Boolean, default: true },
    defaultRoleView: { type: String, default: 'admin' }
  },
  { timestamps: true }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;

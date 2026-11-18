import Settings from '../models/Settings.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

const DEFAULT_SETTINGS = {
  universityName: 'MIT Vishwaprayag University', universityShortName: 'MIT-VPU',
  campusCity: 'Solapur, Maharashtra', campusTerminalStop: 'MIT-VPU Campus',
  academicSession: '2026-2027 (Semester I)', defaultUgDuration: '4', defaultPgDuration: '2',
  autoAssignDepartments: true, requireSpecialization: true,
  fleetOperatingHours: '06:30 AM – 07:30 PM', defaultBusCapacity: 50,
  duplicateTripPrevention: true, allowManualPassFallback: true,
  parentPushNotifications: true, delayAlertThresholdMinutes: 5,
  arrivalNotificationsEnabled: true, dailyCoordinatorDigest: true,
  gpsUpdateFrequency: '1.0', simulatedSpeedKmH: '38', mapZoomLevel: 13,
  solapurCorridorLoop: true, minFaceConfidence: 92.0, enableFingerprintFallback: true,
  cameraSimulatedLatency: '0.18', unregisteredFaceAlert: true,
  tableDensity: 'standard', showDemoNoticeBanners: true,
  enablePulseAnimations: true, defaultRoleView: 'admin'
};

// GET /api/settings
export const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({ key: 'system' });
    if (!settings) {
      settings = await Settings.create({ key: 'system', ...DEFAULT_SETTINGS });
    }
    return successResponse(res, 200, 'Settings fetched.', settings);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// PUT /api/settings
export const updateSettings = async (req, res) => {
  try {
    const { key, _id, createdAt, updatedAt, __v, ...updates } = req.body;
    const settings = await Settings.findOneAndUpdate(
      { key: 'system' }, { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );
    return successResponse(res, 200, 'Settings updated successfully.', settings);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// POST /api/settings/reset
export const resetSettings = async (req, res) => {
  try {
    const settings = await Settings.findOneAndUpdate(
      { key: 'system' }, { $set: DEFAULT_SETTINGS },
      { new: true, upsert: true }
    );
    return successResponse(res, 200, 'Settings reset to defaults successfully.', settings);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

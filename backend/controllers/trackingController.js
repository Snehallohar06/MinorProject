import Tracking from '../models/Tracking.js';
import Bus from '../models/Bus.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

// PATCH /api/tracking/:busId/location
export const updateBusLocation = async (req, res) => {
  try {
    const { busId } = req.params;
    const { lat, lng, speed, status, nextStop, etaNextStop, currentStopIndex, fuelLevel } = req.body;
    if (lat === undefined || lng === undefined) return errorResponse(res, 400, 'lat and lng are required.');

    const bus = await Bus.findOne({ id: busId });
    if (!bus) return errorResponse(res, 404, `Bus ${busId} not found.`);

    const now = new Date();
    // Update or create tracking record (upsert)
    const tracking = await Tracking.findOneAndUpdate(
      { busId },
      {
        $set: {
          busId, currentLat: lat, currentLng: lng,
          currentSpeed: speed || 0, lastGpsUpdate: now,
          status: status || bus.status,
          nextStop: nextStop || bus.nextStop,
          etaNextStop: etaNextStop || bus.etaNextStop,
          currentStopIndex: currentStopIndex !== undefined ? currentStopIndex : bus.currentStopIndex,
          fuelLevel: fuelLevel !== undefined ? fuelLevel : bus.fuelLevel
        },
        $push: { locationHistory: { $each: [{ lat, lng, speed: speed || 0, timestamp: now }], $slice: -100 } }
      },
      { upsert: true, new: true }
    );

    // Also update Bus document
    const busUpdate = { lat, lng, lastGpsUpdate: now.toLocaleTimeString() };
    if (speed !== undefined) busUpdate.speed = speed;
    if (status) busUpdate.status = status;
    if (nextStop) busUpdate.nextStop = nextStop;
    if (etaNextStop) busUpdate.etaNextStop = etaNextStop;
    if (currentStopIndex !== undefined) busUpdate.currentStopIndex = currentStopIndex;
    if (fuelLevel !== undefined) busUpdate.fuelLevel = fuelLevel;
    await Bus.findOneAndUpdate({ id: busId }, busUpdate);

    return successResponse(res, 200, `Location updated for ${busId}.`, {
      busId, lat, lng, speed: speed || 0, status: status || bus.status,
      nextStop: nextStop || bus.nextStop, lastGpsUpdate: now.toISOString()
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/tracking
export const getAllTracking = async (req, res) => {
  try {
    const buses = await Bus.find({}).sort({ id: 1 });
    const trackingDocs = await Tracking.find({});
    const trackingMap = new Map(trackingDocs.map(t => [t.busId, t]));

    const fleetTelemetry = buses.map(bus => {
      const tracking = trackingMap.get(bus.id);
      const hasLiveGps = Boolean(tracking?.currentLat && tracking?.currentLng);
      return {
        busId: bus.id,
        routeNumber: bus.routeNumber,
        routeName: bus.routeName,
        vehicleNumber: bus.vehicleNumber,
        driverName: bus.driverName,
        driverPhone: bus.driverPhone,
        attendantName: bus.attendantName,
        lat: tracking?.currentLat ?? bus.lat ?? null,
        lng: tracking?.currentLng ?? bus.lng ?? null,
        speed: tracking?.currentSpeed ?? bus.speed ?? 0,
        status: tracking?.status || bus.status || 'Parked',
        nextStop: tracking?.nextStop || bus.nextStop || 'Campus Terminal',
        etaNextStop: tracking?.etaNextStop || bus.etaNextStop || '—',
        currentStopIndex: tracking?.currentStopIndex ?? bus.currentStopIndex ?? 0,
        fuelLevel: tracking?.fuelLevel ?? bus.fuelLevel ?? 100,
        currentOccupancy: bus.currentOccupancy || 0,
        capacity: bus.capacity || 50,
        lastGpsUpdate: tracking?.lastGpsUpdate || bus.lastGpsUpdate || 'Not Available',
        hasLiveGps,
        stops: bus.stops || []
      };
    });

    return successResponse(res, 200, 'Fleet tracking telemetry fetched.', fleetTelemetry);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/tracking/:busId
export const getBusTracking = async (req, res) => {
  try {
    const { busId } = req.params;
    const bus = await Bus.findOne({ id: busId });
    if (!bus) return errorResponse(res, 404, `Bus ${busId} not found.`);

    const tracking = await Tracking.findOne({ busId });

    return successResponse(res, 200, 'Tracking data fetched.', {
      busId: bus.id, routeNumber: bus.routeNumber, routeName: bus.routeName,
      vehicleNumber: bus.vehicleNumber, driverName: bus.driverName, driverPhone: bus.driverPhone,
      lat: tracking?.currentLat || bus.lat, lng: tracking?.currentLng || bus.lng,
      speed: tracking?.currentSpeed || bus.speed,
      status: tracking?.status || bus.status,
      nextStop: tracking?.nextStop || bus.nextStop,
      etaNextStop: tracking?.etaNextStop || bus.etaNextStop,
      currentStopIndex: tracking?.currentStopIndex || bus.currentStopIndex,
      fuelLevel: tracking?.fuelLevel || bus.fuelLevel,
      currentOccupancy: bus.currentOccupancy, capacity: bus.capacity,
      lastGpsUpdate: tracking?.lastGpsUpdate || bus.lastGpsUpdate,
      stops: bus.stops,
      recentHistory: tracking?.locationHistory?.slice(-10) || []
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

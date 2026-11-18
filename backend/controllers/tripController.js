import Trip from '../models/Trip.js';
import Bus from '../models/Bus.js';
import BoardingRecord from '../models/BoardingRecord.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

// POST /api/trips
export const createTrip = async (req, res) => {
  try {
    const { busId, tripType, notes } = req.body;
    if (!busId) return errorResponse(res, 400, 'Bus ID is required.');
    const bus = await Bus.findOne({ id: busId });
    if (!bus) return errorResponse(res, 404, `Bus ${busId} not found.`);
    const today = new Date().toISOString().slice(0, 10);
    const tripId = `TRIP-${today.replace(/-/g, '')}-${busId}`;
    const existing = await Trip.findOne({ tripId });
    if (existing && existing.status === 'Active') return errorResponse(res, 409, `An active trip for ${busId} already exists today.`);
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const trip = await Trip.create({
      tripId, busId, routeNumber: bus.routeNumber, routeName: bus.routeName,
      driverName: bus.driverName, startedBy: req.user?.name || 'System',
      date: today, startTime: timeNow, status: 'Active',
      tripType: tripType || 'Morning', notes: notes || ''
    });
    // Update bus status to In Transit
    await Bus.findOneAndUpdate({ id: busId }, { status: 'In Transit' });
    return successResponse(res, 201, 'Trip started successfully.', trip);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/trips
export const getAllTrips = async (req, res) => {
  try {
    const { busId, status, date, limit = 50 } = req.query;
    let query = {};
    if (busId) query.busId = busId;
    if (status) query.status = status;
    if (date) query.date = date;
    const trips = await Trip.find(query).sort({ createdAt: -1 }).limit(Number(limit));
    return successResponse(res, 200, 'Trips fetched.', trips);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/trips/:id
export const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findOne({ tripId: req.params.id }) || await Trip.findById(req.params.id);
    if (!trip) return errorResponse(res, 404, 'Trip not found.');
    // Count boarding/departure records for this trip
    const boardings = await BoardingRecord.countDocuments({ tripId: trip.tripId, eventType: 'Boarding' });
    const departures = await BoardingRecord.countDocuments({ tripId: trip.tripId, eventType: 'Departure' });
    return successResponse(res, 200, 'Trip fetched.', { ...trip.toObject(), totalBoarded: boardings, totalDeparted: departures });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// PATCH /api/trips/:id/end
export const endTrip = async (req, res) => {
  try {
    const trip = await Trip.findOne({ tripId: req.params.id }) || await Trip.findById(req.params.id);
    if (!trip) return errorResponse(res, 404, 'Trip not found.');
    if (trip.status === 'Completed') return errorResponse(res, 400, 'Trip is already completed.');
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const boardings = await BoardingRecord.countDocuments({ tripId: trip.tripId, eventType: 'Boarding' });
    const departures = await BoardingRecord.countDocuments({ tripId: trip.tripId, eventType: 'Departure' });
    trip.status = 'Completed';
    trip.endTime = timeNow;
    trip.totalBoarded = boardings;
    trip.totalDeparted = departures;
    await trip.save();
    // Reset bus occupancy and status
    await Bus.findOneAndUpdate({ id: trip.busId }, { status: 'Parked', currentOccupancy: 0 });
    return successResponse(res, 200, 'Trip ended successfully.', trip);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

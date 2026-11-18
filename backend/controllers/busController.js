import Bus from '../models/Bus.js';
import Student from '../models/Student.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

// POST /api/buses
export const createBus = async (req, res) => {
  try {
    const { id, routeNumber, routeName, vehicleNumber, driverName, driverPhone, attendantName, capacity, stops } = req.body;
    if (!id || !routeNumber || !routeName || !vehicleNumber) {
      return errorResponse(res, 400, 'Bus ID, route number, route name, and vehicle number are required.');
    }
    const existing = await Bus.findOne({ id });
    if (existing) return errorResponse(res, 409, `Bus ${id} already exists.`);
    const bus = await Bus.create({ id, routeNumber, routeName, vehicleNumber, driverName: driverName || '', driverPhone: driverPhone || '', attendantName: attendantName || '', capacity: capacity || 50, stops: stops || [], status: 'Parked', currentOccupancy: 0 });
    return successResponse(res, 201, 'Bus registered successfully.', bus);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/buses
export const getAllBuses = async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};
    if (status && status !== 'ALL') query.status = status;
    if (search) query.$or = [
      { id: { $regex: search, $options: 'i' } },
      { vehicleNumber: { $regex: search, $options: 'i' } },
      { routeName: { $regex: search, $options: 'i' } },
      { driverName: { $regex: search, $options: 'i' } }
    ];
    const buses = await Bus.find(query).sort({ id: 1 });
    return successResponse(res, 200, 'Buses fetched successfully.', buses);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/buses/:id
export const getBusById = async (req, res) => {
  try {
    const bus = await Bus.findOne({ id: req.params.id });
    if (!bus) return errorResponse(res, 404, `Bus ${req.params.id} not found.`);
    const assignedStudents = await Student.find({ assignedBus: bus.id });
    return successResponse(res, 200, 'Bus details fetched.', { bus, assignedStudents });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// PUT /api/buses/:id
export const updateBus = async (req, res) => {
  try {
    const bus = await Bus.findOneAndUpdate({ id: req.params.id }, { $set: req.body }, { new: true, runValidators: true });
    if (!bus) return errorResponse(res, 404, `Bus ${req.params.id} not found.`);
    return successResponse(res, 200, 'Bus updated successfully.', bus);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// DELETE /api/buses/:id
export const deleteBus = async (req, res) => {
  try {
    const bus = await Bus.findOneAndDelete({ id: req.params.id });
    if (!bus) return errorResponse(res, 404, `Bus ${req.params.id} not found.`);
    return successResponse(res, 200, `Bus ${req.params.id} deleted successfully.`);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// PATCH /api/buses/:busId/stops/:stopId
export const updateBusStop = async (req, res) => {
  try {
    const { busId, stopId } = req.params;
    const { name, scheduledTime } = req.body;
    const bus = await Bus.findOne({ id: busId });
    if (!bus) return errorResponse(res, 404, `Bus ${busId} not found.`);
    const stopIndex = bus.stops.findIndex(s => s.id === stopId);
    if (stopIndex === -1) return errorResponse(res, 404, `Stop ${stopId} not found on bus ${busId}.`);
    if (name) bus.stops[stopIndex].name = name;
    if (scheduledTime) bus.stops[stopIndex].scheduledTime = scheduledTime;
    await bus.save();
    return successResponse(res, 200, 'Bus stop updated successfully.', bus);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

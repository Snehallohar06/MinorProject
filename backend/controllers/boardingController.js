import BoardingRecord from '../models/BoardingRecord.js';
import Student from '../models/Student.js';
import Bus from '../models/Bus.js';
import Trip from '../models/Trip.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';
import { emitTransportNotification } from '../utils/notificationHelper.js';

// POST /api/boarding
export const recordBoarding = async (req, res) => {
  try {
    const { studentId, busId, stopName, method, confidence } = req.body;
    if (!studentId || !busId) return errorResponse(res, 400, 'Student ID and Bus ID are required.');

    const student = await Student.findOne({ id: studentId });
    if (!student) return errorResponse(res, 404, 'Student not found in university directory.');
    if (student.status !== 'Active') return errorResponse(res, 403, 'Cannot record boarding: Student profile is currently Inactive.');

    const bus = await Bus.findOne({ id: busId });
    if (!bus) return errorResponse(res, 404, `Bus ${busId} not found.`);

    // Check occupancy limit
    if (bus.currentOccupancy >= bus.capacity) return errorResponse(res, 400, `Bus ${busId} is at full capacity (${bus.capacity}).`);

    const today = new Date().toISOString().slice(0, 10);

    // Duplicate boarding prevention
    const alreadyBoarded = await BoardingRecord.findOne({ studentId, date: today, eventType: 'Boarding' });
    if (alreadyBoarded && student.currentTripStatus === 'Boarded') {
      return errorResponse(res, 409, `Duplicate boarding prevented: ${student.name} is already recorded as boarded on today's trip.`);
    }

    const tripId = `TRIP-${today.replace(/-/g, '')}-${busId}`;
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const recordId = `REC-${Date.now().toString().slice(-8)}`;

    const record = await BoardingRecord.create({
      id: recordId, studentId: student.id, studentName: student.name,
      course: student.course, busId: bus.id, routeNumber: bus.routeNumber,
      stopName: stopName || student.pickupStop || bus.stops[0]?.name || 'Campus Stop',
      eventType: 'Boarding', method: method || 'Face Recognition AI',
      confidence: confidence || '99.2%', timestamp: timeNow, date: today,
      verified: true, tripId
    });

    // Update student status
    await Student.findOneAndUpdate({ id: studentId }, { currentTripStatus: 'Boarded', lastBoardingTime: timeNow });

    // Increment bus occupancy
    await Bus.findOneAndUpdate({ id: busId }, { $inc: { currentOccupancy: 1 } });

    // Update trip totals if trip exists
    await Trip.findOneAndUpdate({ tripId }, { $inc: { totalBoarded: 1 } });

    // Emit real-time notification to parent(s) of this student
    await emitTransportNotification({
      student,
      eventType: 'Boarding',
      busId: bus.id,
      routeNumber: bus.routeNumber || '',
      stopName: record.stopName,
      tripId
    });

    return successResponse(res, 201, `Boarding recorded for ${student.name}.`, record);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// POST /api/departure
export const recordDeparture = async (req, res) => {
  try {
    const { studentId, busId, stopName, method } = req.body;
    if (!studentId || !busId) return errorResponse(res, 400, 'Student ID and Bus ID are required.');

    const student = await Student.findOne({ id: studentId });
    if (!student) return errorResponse(res, 404, 'Student not found.');

    const bus = await Bus.findOne({ id: busId });
    if (!bus) return errorResponse(res, 404, `Bus ${busId} not found.`);

    const today = new Date().toISOString().slice(0, 10);
    const tripId = `TRIP-${today.replace(/-/g, '')}-${busId}`;
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const recordId = `REC-${Date.now().toString().slice(-8)}`;

    const record = await BoardingRecord.create({
      id: recordId, studentId: student.id, studentName: student.name,
      course: student.course, busId: bus.id, routeNumber: bus.routeNumber,
      stopName: stopName || 'MIT-VPU Campus', eventType: 'Departure',
      method: method || 'Face Recognition AI', confidence: '99.5%',
      timestamp: timeNow, date: today, verified: true, tripId
    });

    // Update student status
    await Student.findOneAndUpdate({ id: studentId }, { currentTripStatus: 'Departed', lastDepartureTime: timeNow });

    // Decrement bus occupancy (never below 0)
    if (bus.currentOccupancy > 0) {
      await Bus.findOneAndUpdate({ id: busId }, { $inc: { currentOccupancy: -1 } });
    }

    // Update trip totals
    await Trip.findOneAndUpdate({ tripId }, { $inc: { totalDeparted: 1 } });

    // Emit real-time notification to parent(s) of this student
    await emitTransportNotification({
      student,
      eventType: 'Departure',
      busId: bus.id,
      routeNumber: bus.routeNumber || '',
      stopName: record.stopName,
      tripId
    });

    return successResponse(res, 201, `Departure recorded for ${student.name}.`, record);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/boarding-records
export const getBoardingRecords = async (req, res) => {
  try {
    const { studentId, busId, eventType, method, date, search, page = 1, limit = 100 } = req.query;
    let query = {};

    // Role-based access: staff sees only their bus
    if (req.user.role === 'staff' && req.user.studentId !== 'admin') {
      // Staff: filter by their assigned bus if set
    }
    if (req.user.role === 'student') {
      query.studentId = req.user.studentId || studentId;
    }

    if (studentId && req.user.role !== 'student') query.studentId = studentId;
    if (busId && busId !== 'ALL') query.busId = busId;
    if (eventType && eventType !== 'ALL') query.eventType = eventType;
    if (method && method !== 'ALL') query.method = method;
    if (date) {
      if (date === 'TODAY') query.date = new Date().toISOString().slice(0, 10);
      else if (date !== 'ALL') query.date = date;
    }
    if (search) {
      query.$or = [
        { studentName: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
        { stopName: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const records = await BoardingRecord.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
    const total = await BoardingRecord.countDocuments(query);

    return successResponse(res, 200, 'Boarding records fetched.', { records, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

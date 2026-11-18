import Student from '../models/Student.js';
import BoardingRecord from '../models/BoardingRecord.js';
import Bus from '../models/Bus.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

// POST /api/attendance/verify  (simulates face/fingerprint scan at doorway)
export const verifyAttendance = async (req, res) => {
  try {
    const { studentId, busId, stopName, method, confidence } = req.body;
    if (!studentId) return errorResponse(res, 400, 'Student ID is required.');

    const student = await Student.findOne({ id: studentId });
    if (!student) {
      return successResponse(res, 200, 'Unknown face detected.', {
        verified: false, status: 'unknown', message: 'Student not found in biometric directory.'
      });
    }
    if (student.status !== 'Active') {
      return successResponse(res, 200, 'Inactive student detected.', {
        verified: false, status: 'inactive', student: { name: student.name, id: student.id }, message: 'Student account is inactive.'
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    const alreadyBoarded = await BoardingRecord.findOne({ studentId, date: today, eventType: 'Boarding' });

    if (alreadyBoarded) {
      return successResponse(res, 200, 'Student already boarded.', {
        verified: true, status: 'duplicate', student: { name: student.name, id: student.id, course: student.course, assignedBus: student.assignedBus, pickupStop: student.pickupStop, biometricStatus: student.biometricStatus }, message: `${student.name} is already marked as boarded for today's trip.`
      });
    }

    // Auto-record boarding
    const targetBusId = busId || student.assignedBus;
    const bus = await Bus.findOne({ id: targetBusId });
    if (bus && bus.currentOccupancy < bus.capacity) {
      const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const tripId = `TRIP-${today.replace(/-/g, '')}-${targetBusId}`;
      await BoardingRecord.create({
        id: `REC-${Date.now().toString().slice(-8)}`, studentId: student.id, studentName: student.name,
        course: student.course, busId: targetBusId, routeNumber: bus.routeNumber,
        stopName: stopName || student.pickupStop, eventType: 'Boarding',
        method: method || 'Face Recognition AI', confidence: confidence || '99.4%',
        timestamp: timeNow, date: today, verified: true, tripId
      });
      await Student.findOneAndUpdate({ id: studentId }, { currentTripStatus: 'Boarded', lastBoardingTime: timeNow });
      await Bus.findOneAndUpdate({ id: targetBusId }, { $inc: { currentOccupancy: 1 } });
    }

    return successResponse(res, 200, 'Student verified and boarding recorded.', {
      verified: true, status: 'success',
      student: { name: student.name, id: student.id, course: student.course, assignedBus: student.assignedBus, pickupStop: student.pickupStop, biometricStatus: student.biometricStatus, avatar: student.avatar },
      confidence: confidence || '99.4%', latency: '0.18s'
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// GET /api/attendance
export const getAttendance = async (req, res) => {
  try {
    const { date, busId, status } = req.query;
    const targetDate = date || new Date().toISOString().slice(0, 10);

    // Get today's boarding records
    let recQuery = { date: targetDate, eventType: 'Boarding' };
    if (busId && busId !== 'ALL') recQuery.busId = busId;
    const boardedRecords = await BoardingRecord.find(recQuery);
    const boardedStudentIds = boardedRecords.map(r => r.studentId);

    // Get all students for that bus
    let studentQuery = { status: 'Active' };
    if (busId && busId !== 'ALL') studentQuery.assignedBus = busId;
    const allStudents = await Student.find(studentQuery);

    // Build attendance list
    const attendanceList = allStudents.map(s => ({
      studentId: s.id, studentName: s.name, course: s.course, assignedBus: s.assignedBus,
      pickupStop: s.pickupStop, scheduledTime: s.scheduledTime, biometricStatus: s.biometricStatus,
      currentTripStatus: s.currentTripStatus, lastBoardingTime: s.lastBoardingTime,
      hasBoarded: boardedStudentIds.includes(s.id)
    }));

    const boarded = attendanceList.filter(a => a.hasBoarded).length;
    const pending = attendanceList.filter(a => !a.hasBoarded).length;

    return successResponse(res, 200, 'Attendance fetched.', {
      date: targetDate, totalStudents: allStudents.length, boarded, pending,
      attendanceRate: allStudents.length > 0 ? ((boarded / allStudents.length) * 100).toFixed(1) + '%' : '0%',
      attendance: status === 'pending' ? attendanceList.filter(a => !a.hasBoarded) : status === 'boarded' ? attendanceList.filter(a => a.hasBoarded) : attendanceList
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

import Trip from '../models/Trip.js';
import Student from '../models/Student.js';
import Bus from '../models/Bus.js';
import BoardingRecord from '../models/BoardingRecord.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

// GET /api/manifests/:tripId
export const getManifest = async (req, res) => {
  try {
    const { tripId } = req.params;
    const { status, search } = req.query;

    // Find trip (by tripId string or MongoDB _id)
    let trip = await Trip.findOne({ tripId });
    
    // If no trip found by tripId, try to find bus-based manifest
    let busId, routeNumber, tripDate;
    if (!trip) {
      // Parse tripId: TRIP-YYYYMMDD-BUSXX
      const parts = tripId.split('-');
      if (parts.length >= 3) {
        const dateStr = parts[1];
        busId = parts.slice(2).join('-');
        tripDate = `${dateStr.slice(0,4)}-${dateStr.slice(4,6)}-${dateStr.slice(6,8)}`;
      } else {
        return errorResponse(res, 404, `Trip ${tripId} not found.`);
      }
    } else {
      busId = trip.busId;
      routeNumber = trip.routeNumber;
      tripDate = trip.date;
    }

    const bus = await Bus.findOne({ id: busId });
    if (!bus) return errorResponse(res, 404, `Bus ${busId} not found.`);

    // Get assigned students for this bus
    let studentQuery = { assignedBus: busId };
    const allStudents = await Student.find(studentQuery);

    // Get boarding records for this trip
    const boardingRecords = await BoardingRecord.find({ tripId, eventType: 'Boarding' });
    const departureRecords = await BoardingRecord.find({ tripId, eventType: 'Departure' });
    const boardedIds = new Set(boardingRecords.map(r => r.studentId));
    const departedIds = new Set(departureRecords.map(r => r.studentId));

    // Build manifest entries
    let manifest = allStudents.map(s => ({
      studentId: s.id, studentName: s.name, course: s.course, department: s.department,
      academicYear: s.academicYear, semester: s.semester, phone: s.phone,
      seatNumber: s.seatNumber, pickupStop: s.pickupStop, scheduledTime: s.scheduledTime,
      biometricStatus: s.biometricStatus, avatar: s.avatar,
      currentTripStatus: departedIds.has(s.id) ? 'Departed' : boardedIds.has(s.id) ? 'Boarded' : 'Pending',
      lastBoardingTime: boardingRecords.find(r => r.studentId === s.id)?.timestamp || '—',
      lastDepartureTime: departureRecords.find(r => r.studentId === s.id)?.timestamp || '—'
    }));

    // Apply filters
    if (status && status !== 'ALL') manifest = manifest.filter(m => m.currentTripStatus === status);
    if (search) {
      const s = search.toLowerCase();
      manifest = manifest.filter(m =>
        m.studentName.toLowerCase().includes(s) ||
        m.studentId.toLowerCase().includes(s) ||
        m.course.toLowerCase().includes(s) ||
        m.pickupStop.toLowerCase().includes(s)
      );
    }

    const boarded = manifest.filter(m => m.currentTripStatus === 'Boarded').length;
    const departed = manifest.filter(m => m.currentTripStatus === 'Departed').length;
    const pending = manifest.filter(m => m.currentTripStatus === 'Pending').length;

    return successResponse(res, 200, 'Manifest fetched.', {
      tripId, trip: trip || { tripId, busId, date: tripDate, status: 'Active' },
      bus: { id: bus.id, routeNumber: bus.routeNumber, routeName: bus.routeName, vehicleNumber: bus.vehicleNumber, driverName: bus.driverName, driverPhone: bus.driverPhone, attendantName: bus.attendantName, capacity: bus.capacity, currentOccupancy: bus.currentOccupancy, status: bus.status, stops: bus.stops },
      summary: { total: allStudents.length, boarded, departed, pending },
      passengers: manifest
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

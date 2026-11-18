import Bus from '../models/Bus.js';
import Student from '../models/Student.js';
import BoardingRecord from '../models/BoardingRecord.js';
import Trip from '../models/Trip.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

// GET /api/staff/dashboard
export const getStaffDashboard = async (req, res) => {
  try {
    // Staff sees their assigned bus. Admin sees bus-01 as default dashboard.
    const assignedBusId = req.user.role === 'staff' ? (req.user.studentId || 'BUS-01') : 'BUS-01';
    // Note: in this system, staff's assignedBus is stored in studentId field as a workaround, or use 'BUS-01' as default

    const bus = await Bus.findOne({ id: assignedBusId }) || await Bus.findOne({}).sort({ id: 1 });
    if (!bus) return errorResponse(res, 404, 'No assigned bus found.');

    const today = new Date().toISOString().slice(0, 10);
    const assignedStudents = await Student.find({ assignedBus: bus.id, status: 'Active' });
    const boardingToday = await BoardingRecord.find({ busId: bus.id, date: today, eventType: 'Boarding' });
    const departureToday = await BoardingRecord.find({ busId: bus.id, date: today, eventType: 'Departure' });
    const activeTrip = await Trip.findOne({ busId: bus.id, date: today, status: 'Active' });

    return successResponse(res, 200, 'Staff dashboard data fetched.', {
      assignedBus: {
        id: bus.id, routeNumber: bus.routeNumber, routeName: bus.routeName,
        vehicleNumber: bus.vehicleNumber, driverName: bus.driverName, driverPhone: bus.driverPhone,
        attendantName: bus.attendantName, capacity: bus.capacity, currentOccupancy: bus.currentOccupancy,
        status: bus.status, speed: bus.speed, fuelLevel: bus.fuelLevel,
        nextStop: bus.nextStop, etaNextStop: bus.etaNextStop, lat: bus.lat, lng: bus.lng,
        stops: bus.stops
      },
      stats: {
        totalAssignedStudents: assignedStudents.length,
        boardedToday: boardingToday.length,
        departedToday: departureToday.length,
        pendingBoarding: assignedStudents.length - boardingToday.length,
        occupancyPercentage: bus.capacity > 0 ? ((bus.currentOccupancy / bus.capacity) * 100).toFixed(0) + '%' : '0%'
      },
      activeTrip: activeTrip || null,
      recentBoarding: boardingToday.slice(-5)
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

import BoardingRecord from '../models/BoardingRecord.js';
import Trip from '../models/Trip.js';
import Bus from '../models/Bus.js';
import Student from '../models/Student.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

// GET /api/reports/trips
export const getTripReports = async (req, res) => {
  try {
    const { busId, eventType, method, date, search, page = 1, limit = 100 } = req.query;

    // Build filter query matching frontend filters
    let query = {};
    if (busId && busId !== 'ALL') query.busId = busId;
    if (eventType && eventType !== 'ALL') query.eventType = eventType;
    if (method && method !== 'ALL') query.method = method;

    const today = new Date().toISOString().slice(0, 10);
    if (date === 'TODAY') query.date = today;
    else if (date === 'HISTORICAL') query.date = { $lt: today };
    else if (date && date !== 'ALL') query.date = date;

    if (search) {
      query.$or = [
        { studentName: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } },
        { stopName: { $regex: search, $options: 'i' } },
        { course: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const records = await BoardingRecord.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));
    const total = await BoardingRecord.countDocuments(query);

    // Summary stats
    const totalBoarding = await BoardingRecord.countDocuments({ eventType: 'Boarding' });
    const totalDeparture = await BoardingRecord.countDocuments({ eventType: 'Departure' });
    const todayBoarding = await BoardingRecord.countDocuments({ date: today, eventType: 'Boarding' });
    const buses = await Bus.find({}).select('id routeNumber routeName capacity currentOccupancy status');
    const totalStudents = await Student.countDocuments({ status: 'Active' });

    // Route-wise distribution
    const routeDistribution = await BoardingRecord.aggregate([
      { $match: { eventType: 'Boarding' } },
      { $group: { _id: '$busId', count: { $sum: 1 }, routeNumber: { $first: '$routeNumber' } } },
      { $sort: { count: -1 } }
    ]);

    return successResponse(res, 200, 'Trip reports fetched.', {
      records, total, page: Number(page), limit: Number(limit),
      summary: {
        totalBoardingRecords: totalBoarding, totalDepartureRecords: totalDeparture,
        todayBoardings: todayBoarding, totalActiveStudents: totalStudents,
        boardingComplianceRate: totalStudents > 0 ? ((todayBoarding / totalStudents) * 100).toFixed(1) + '%' : '0%'
      },
      buses, routeDistribution
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

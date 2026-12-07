import Student from '../models/Student.js';
import Bus from '../models/Bus.js';
import BoardingRecord from '../models/BoardingRecord.js';
import Notification from '../models/Notification.js';
import Course from '../models/Course.js';
import Department from '../models/Department.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

/**
 * @desc    Get Student Dashboard Data
 * @route   GET /api/student/dashboard
 * @access  Private (Student / Admin)
 */
export const getStudentDashboard = async (req, res, next) => {
  try {
    let studentId = req.user.studentId || req.user.username;

    // Find student record
    let student = await Student.findOne({
      $or: [
        { id: studentId },
        { id: studentId.toUpperCase() }
      ]
    });

    // If logged in as admin viewing student dashboard or demo student fallback
    if (!student) {
      student = await Student.findOne({ id: 'MITVPU-2024-CSE-042' }) || await Student.findOne();
    }

    if (!student) {
      return errorResponse(res, 404, 'No student record found for this profile.');
    }

    // Find assigned bus
    const bus = await Bus.findOne({ id: student.assignedBus }) || await Bus.findOne();

    // Find student boarding history
    const boardingRecords = await BoardingRecord.find({
      studentId: student.id
    }).sort({ createdAt: -1 });

    // Find student notifications
    const notifications = await Notification.find({
      $or: [
        { studentId: student.id },
        { busId: student.assignedBus },
        { recipientRole: { $in: ['all', 'student'] } }
      ]
    }).sort({ createdAt: -1 }).limit(10);

    const digitalPass = {
      passId: `PASS-${student.id}`,
      studentName: student.name,
      studentId: student.id,
      course: student.course,
      department: student.department,
      assignedBus: student.assignedBus,
      assignedRoute: student.assignedRoute,
      pickupStop: student.pickupStop,
      scheduledTime: student.scheduledTime,
      seatNumber: student.seatNumber,
      biometricStatus: student.biometricStatus,
      status: student.status,
      qrPayload: JSON.stringify({
        id: student.id,
        name: student.name,
        bus: student.assignedBus,
        route: student.assignedRoute,
        validThrough: '2026-2027 Academic Year'
      })
    };

    return successResponse(res, 200, 'Student dashboard retrieved successfully', {
      student,
      bus,
      digitalPass,
      boardingRecords,
      notifications
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Parent Dashboard Data
 * @route   GET /api/parent/dashboard
 * @access  Private (Parent / Admin)
 */
export const getParentDashboard = async (req, res, next) => {
  try {
    // Collect all linked ward IDs for authenticated parent
    const wardIds = [];
    if (req.user.wardStudentId) wardIds.push(req.user.wardStudentId.trim());
    if (Array.isArray(req.user.wardStudentIds)) {
      req.user.wardStudentIds.forEach(id => {
        if (id && id.trim() && !wardIds.includes(id.trim())) wardIds.push(id.trim());
      });
    }

    // Match ward student record(s) case-insensitively, or fallback to parentEmail on Student
    let wardStudent = null;
    if (wardIds.length > 0) {
      const wardRegexes = wardIds.map(
        id => new RegExp(`^${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
      );
      wardStudent = await Student.findOne({ id: { $in: wardRegexes } });
    }

    if (!wardStudent && req.user.email) {
      const parentEmail = req.user.email.toLowerCase().trim();
      wardStudent = await Student.findOne({ parentEmail });
      if (wardStudent && !wardIds.includes(wardStudent.id)) {
        wardIds.push(wardStudent.id);
      }
    }

    const parentUserId = req.user._id.toString();

    if (!wardStudent) {
      const generalNotifications = await Notification.find({
        $or: [
          { recipientUserId: parentUserId },
          { recipientRole: { $in: ['all', 'parent'] }, studentId: { $in: ['', null] } }
        ]
      }).sort({ createdAt: -1 }).limit(50);

      const unreadWardCount = generalNotifications.filter(n => !n.read).length;

      return successResponse(res, 200, 'Parent dashboard retrieved (no linked ward yet)', {
        wardStudent: null,
        assignedBus: null,
        wardRecords: [],
        wardNotifications: generalNotifications,
        unreadWardCount,
        linked: false
      });
    }

    // Ensure canonical wardStudent.id is included for records/notifications queries
    if (!wardIds.includes(wardStudent.id)) {
      wardIds.push(wardStudent.id);
    }

    // Find ward's bus
    const assignedBus = await Bus.findOne({ id: wardStudent.assignedBus }) || null;

    // Find ward travel records strictly for this parent's linked student(s)
    const wardRecords = await BoardingRecord.find({
      studentId: { $in: wardIds }
    }).sort({ createdAt: -1 });

    // Find ward notifications: by studentId, by this parent's recipientUserId, or general parent notices
    const wardNotifications = await Notification.find({
      $or: [
        { studentId: { $in: wardIds } },
        { recipientUserId: parentUserId },
        { recipientRole: { $in: ['all', 'parent'] }, studentId: { $in: ['', null] } }
      ]
    }).sort({ createdAt: -1 }).limit(50);

    const unreadWardCount = wardNotifications.filter(n => !n.read).length;

    return successResponse(res, 200, 'Parent dashboard retrieved successfully', {
      wardStudent,
      assignedBus,
      wardRecords,
      wardNotifications,
      unreadWardCount,
      linked: true
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Admin Dashboard Data
 * @route   GET /api/admin/dashboard
 * @access  Private (Admin)
 */
export const getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalStudents,
      activeStudents,
      totalBuses,
      activeBuses,
      totalCourses,
      totalDepartments,
      recentBoardingRecords,
      buses
    ] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: 'Active' }),
      Bus.countDocuments(),
      Bus.countDocuments({ status: 'In Transit' }),
      Course.countDocuments(),
      Department.countDocuments(),
      BoardingRecord.find().sort({ createdAt: -1 }).limit(10),
      Bus.find().sort({ routeNumber: 1 })
    ]);

    const activeTripDate = new Date().toISOString().slice(0, 10);
    const todayBoardingCount = await BoardingRecord.countDocuments({
      date: activeTripDate,
      eventType: 'Boarding'
    });

    const stats = {
      totalStudents,
      activeStudents,
      totalBuses,
      activeBusesCount: activeBuses,
      busesFleetRatio: `${activeBuses} / ${totalBuses}`,
      todayBoardingCount,
      totalCourses,
      totalDepartments,
      faceRecognitionAccuracy: '99.2%',
      scheduleAdherence: '98.1%'
    };

    return successResponse(res, 200, 'Admin dashboard retrieved successfully', {
      stats,
      recentBoardingRecords,
      fleetSnapshot: buses
    });
  } catch (error) {
    next(error);
  }
};



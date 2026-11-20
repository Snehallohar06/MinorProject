import Student from '../models/Student.js';
import Bus from '../models/Bus.js';
import User from '../models/User.js';
import BoardingRecord from '../models/BoardingRecord.js';
import Notification from '../models/Notification.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

/**
 * Helper: Extract all authorized student IDs linked to a parent user
 */
export const getParentWardIds = (user) => {
  if (!user) return [];
  const ids = [];
  if (user.wardStudentId && typeof user.wardStudentId === 'string' && user.wardStudentId.trim() !== '') {
    ids.push(user.wardStudentId.trim());
  }
  if (Array.isArray(user.wardStudentIds)) {
    user.wardStudentIds.forEach((id) => {
      if (id && typeof id === 'string' && id.trim() !== '' && !ids.includes(id.trim())) {
        ids.push(id.trim());
      }
    });
  }
  return ids;
};

/**
 * Helper: Strict validation that user has permission to view a specific student
 * Returns true if user is admin, or if user is a parent whose linked wards contain targetStudentId
 */
export const isAuthorizedForStudent = (user, targetStudentId) => {
  if (!user || !targetStudentId) return false;
  if (user.role === 'admin') return true;
  if (user.role === 'parent') {
    const authorizedWardIds = getParentWardIds(user);
    return authorizedWardIds.includes(targetStudentId.trim());
  }
  return false;
};

/**
 * @desc    Get the student(s) associated with the authenticated parent
 * @route   GET /api/parents/me/student
 * @access  Private (Parent / Admin)
 */
export const getMyStudent = async (req, res, next) => {
  try {
    const requestedStudentId = req.query.studentId;
    const wardIds = getParentWardIds(req.user);

    // If parent has no linked students
    if (req.user.role === 'parent' && wardIds.length === 0) {
      return errorResponse(res, 404, 'No student record found linked to this parent account.');
    }

    // If a specific student ID was requested in query params, verify strict authorization
    let targetId = wardIds[0];
    if (requestedStudentId) {
      if (req.user.role === 'parent' && !isAuthorizedForStudent(req.user, requestedStudentId)) {
        return errorResponse(
          res,
          403,
          `Access denied: You are not authorized to access information for student '${requestedStudentId}'.`
        );
      }
      targetId = requestedStudentId;
    }

    // Look up target student
    let student = null;
    if (targetId) {
      student = await Student.findOne({ id: targetId });
      if (!student && targetId.match(/^[0-9a-fA-F]{24}$/)) {
        student = await Student.findById(targetId);
      }
    }

    // If still not found and user is an admin without a specific ward
    if (!student && req.user.role === 'admin') {
      student = await Student.findOne();
    }

    if (!student) {
      return errorResponse(res, 404, 'No registered student record found linked to this parent.');
    }

    // Fetch assigned bus
    const bus = await Bus.findOne({ id: student.assignedBus }) || null;

    // Also fetch all linked students for parents with multiple children
    const allLinkedStudents = await Student.find({ id: { $in: wardIds } });

    return successResponse(res, 200, 'Parent ward student retrieved successfully', {
      student,
      assignedBus: bus,
      wardStudents: allLinkedStudents
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get details for a specific student, strictly verifying parent ownership
 * @route   GET /api/parents/students/:studentId
 * @access  Private (Parent / Admin)
 */
export const getStudentForParent = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    // Strict cross-parent access prevention
    if (req.user.role === 'parent' && !isAuthorizedForStudent(req.user, studentId)) {
      return errorResponse(
        res,
        403,
        `Access denied: You are not authorized to view data for student '${studentId}'.`
      );
    }

    const student = await Student.findOne({ id: studentId });
    if (!student) {
      return errorResponse(res, 404, `Student '${studentId}' was not found in directory.`);
    }

    const bus = await Bus.findOne({ id: student.assignedBus }) || null;

    return successResponse(res, 200, 'Student details retrieved successfully', {
      student,
      assignedBus: bus
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get boarding / travel history for parent's ward(s), with cross-parent check
 * @route   GET /api/parents/me/records
 * @access  Private (Parent / Admin)
 */
export const getParentWardRecords = async (req, res, next) => {
  try {
    const { studentId } = req.query;
    const wardIds = getParentWardIds(req.user);

    if (req.user.role === 'parent' && wardIds.length === 0) {
      return errorResponse(res, 404, 'No student record found linked to this parent account.');
    }

    // If query requests a specific studentId, strictly enforce authorization
    if (studentId) {
      if (req.user.role === 'parent' && !isAuthorizedForStudent(req.user, studentId)) {
        return errorResponse(
          res,
          403,
          `Access denied: You are not authorized to view transit records for student '${studentId}'.`
        );
      }

      const records = await BoardingRecord.find({ studentId }).sort({ createdAt: -1 });
      return successResponse(res, 200, `Travel records retrieved for student ${studentId}`, {
        count: records.length,
        studentId,
        records
      });
    }

    // If no specific student requested, return records for all wards linked to this parent
    const records = await BoardingRecord.find({
      studentId: { $in: wardIds }
    }).sort({ createdAt: -1 });

    return successResponse(res, 200, 'Travel records retrieved for linked wards', {
      count: records.length,
      wardIds,
      records
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get notifications for parent's ward(s), with cross-parent check
 * @route   GET /api/parents/me/notifications
 * @access  Private (Parent / Admin)
 */
export const getParentWardNotifications = async (req, res, next) => {
  try {
    const { studentId } = req.query;
    const wardIds = getParentWardIds(req.user);

    if (req.user.role === 'parent' && wardIds.length === 0) {
      return errorResponse(res, 404, 'No student record found linked to this parent account.');
    }

    if (studentId) {
      if (req.user.role === 'parent' && !isAuthorizedForStudent(req.user, studentId)) {
        return errorResponse(
          res,
          403,
          `Access denied: You are not authorized to view notifications for student '${studentId}'.`
        );
      }

      const notifications = await Notification.find({
        $or: [
          { studentId },
          { recipientRole: { $in: ['all', 'parent'] }, studentId: { $in: ['', null] } }
        ]
      }).sort({ createdAt: -1 });

      return successResponse(res, 200, `Notifications retrieved for student ${studentId}`, {
        count: notifications.length,
        studentId,
        notifications
      });
    }

    const notifications = await Notification.find({
      $or: [
        { studentId: { $in: wardIds } },
        { recipientRole: { $in: ['all', 'parent'] }, studentId: { $in: ['', null] } }
      ]
    }).sort({ createdAt: -1 });

    return successResponse(res, 200, 'Notifications retrieved for linked wards', {
      count: notifications.length,
      wardIds,
      notifications
    });
  } catch (error) {
    next(error);
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// Admin-Facing Parent Account Linking Operations
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @desc    Search registered parent accounts
 * @route   GET /api/parents/search
 * @access  Private (Admin)
 */
export const searchParents = async (req, res, next) => {
  try {
    const query = req.query.q || '';
    const filter = { role: 'parent' };

    if (query.trim() !== '') {
      const regex = new RegExp(query.trim(), 'i');
      filter.$or = [
        { name: regex },
        { email: regex },
        { username: regex },
        { phone: regex }
      ];
    }

    const parents = await User.find(filter)
      .select('_id name email username phone role roleLabel wardStudentId wardStudentIds avatar')
      .sort({ name: 1 })
      .limit(20);

    return successResponse(res, 200, 'Parents retrieved successfully', {
      count: parents.length,
      parents
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Link a parent account to a student
 * @route   POST /api/parents/link
 * @access  Private (Admin)
 */
export const linkParentToStudent = async (req, res, next) => {
  try {
    const { parentUserId, studentId } = req.body;

    if (!parentUserId || !studentId) {
      return errorResponse(res, 400, 'Both parentUserId and studentId are required.');
    }

    // 1. Verify parent account
    const parentUser = await User.findById(parentUserId);
    if (!parentUser) {
      return errorResponse(res, 404, 'Parent account was not found.');
    }

    if (parentUser.role !== 'parent') {
      return errorResponse(res, 400, `User '${parentUser.name}' does not have the 'parent' role.`);
    }

    // 2. Verify student exists
    const student = await Student.findOne({ id: studentId.trim() });
    if (!student) {
      return errorResponse(res, 404, `Student '${studentId}' was not found in directory.`);
    }

    // 3. Add to wardStudentIds if not already present
    if (!Array.isArray(parentUser.wardStudentIds)) {
      parentUser.wardStudentIds = [];
    }

    if (!parentUser.wardStudentIds.includes(student.id)) {
      parentUser.wardStudentIds.push(student.id);
    }

    // Always maintain backward-compatible wardStudentId (primary ward)
    if (!parentUser.wardStudentId) {
      parentUser.wardStudentId = student.id;
    }

    await parentUser.save();

    return successResponse(res, 200, `Parent '${parentUser.name}' linked to student '${student.name}' (${student.id}).`, {
      parent: {
        id: parentUser._id,
        name: parentUser.name,
        email: parentUser.email,
        wardStudentId: parentUser.wardStudentId,
        wardStudentIds: parentUser.wardStudentIds
      },
      student: {
        id: student.id,
        name: student.name
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Unlink a parent account from a student
 * @route   POST /api/parents/unlink
 * @access  Private (Admin)
 */
export const unlinkParent = async (req, res, next) => {
  try {
    const { parentUserId, studentId } = req.body;

    if (!parentUserId || !studentId) {
      return errorResponse(res, 400, 'Both parentUserId and studentId are required.');
    }

    const parentUser = await User.findById(parentUserId);
    if (!parentUser) {
      return errorResponse(res, 404, 'Parent account was not found.');
    }

    // Remove from wardStudentIds array
    if (Array.isArray(parentUser.wardStudentIds)) {
      parentUser.wardStudentIds = parentUser.wardStudentIds.filter(id => id !== studentId.trim());
    }

    // Adjust backward-compatible primary wardStudentId
    if (parentUser.wardStudentId === studentId.trim()) {
      parentUser.wardStudentId = (parentUser.wardStudentIds && parentUser.wardStudentIds.length > 0)
        ? parentUser.wardStudentIds[0]
        : '';
    }

    await parentUser.save();

    return successResponse(res, 200, `Parent '${parentUser.name}' unlinked from student '${studentId}'.`, {
      parent: {
        id: parentUser._id,
        name: parentUser.name,
        wardStudentId: parentUser.wardStudentId,
        wardStudentIds: parentUser.wardStudentIds
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all parent accounts linked to a student
 * @route   GET /api/parents/linked/:studentId
 * @access  Private (Admin)
 */
export const getLinkedParents = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    const parents = await User.find({
      role: 'parent',
      $or: [
        { wardStudentId: studentId },
        { wardStudentIds: studentId }
      ]
    }).select('_id name email username phone role wardStudentId wardStudentIds');

    return successResponse(res, 200, `Linked parents retrieved for student ${studentId}`, {
      studentId,
      count: parents.length,
      parents
    });
  } catch (error) {
    next(error);
  }
};

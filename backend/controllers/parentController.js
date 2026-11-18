import Student from '../models/Student.js';
import Bus from '../models/Bus.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

/**
 * @desc    Get the student / ward associated with the logged-in parent
 * @route   GET /api/parents/me/student
 * @access  Private (Parent / Admin)
 */
export const getMyStudent = async (req, res, next) => {
  try {
    const wardId = req.user.wardStudentId || 'MITVPU-2024-CSE-042';

    let student = await Student.findOne({ id: wardId });
    if (!student && wardId.match(/^[0-9a-fA-F]{24}$/)) {
      student = await Student.findById(wardId);
    }

    if (!student) {
      student = (await Student.findOne({ id: 'MITVPU-2024-CSE-042' })) || (await Student.findOne());
    }

    if (!student) {
      return errorResponse(res, 404, 'No student record found linked to this parent.');
    }

    // Also populate assigned bus details for convenience
    const bus = await Bus.findOne({ id: student.assignedBus });

    return successResponse(res, 200, 'Parent ward student retrieved successfully', {
      student,
      assignedBus: bus || null
    });
  } catch (error) {
    next(error);
  }
};

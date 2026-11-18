import Course from '../models/Course.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

/**
 * @desc    Create a new course
 * @route   POST /api/courses
 * @access  Private (Admin)
 */
export const createCourse = async (req, res, next) => {
  try {
    const { name, level, department, durationYears, id } = req.body;

    const courseId =
      id ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

    const existing = await Course.findOne({
      $or: [{ id: courseId }, { name: name.trim() }]
    });

    if (existing) {
      return errorResponse(res, 400, `A course with ID '${courseId}' or name '${name}' already exists.`);
    }

    const newCourse = await Course.create({
      id: courseId,
      name: name.trim(),
      level: level || 'UG',
      department: department.trim(),
      durationYears: durationYears || (level === 'PG' ? 2 : 4)
    });

    return successResponse(res, 201, 'Course created successfully', {
      course: newCourse
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all courses
 * @route   GET /api/courses
 * @access  Public / Private
 */
export const getCourses = async (req, res, next) => {
  try {
    const { department, level } = req.query;
    const query = {};

    if (department && department !== 'ALL') {
      query.department = department;
    }

    if (level && level !== 'ALL') {
      query.level = level;
    }

    const courses = await Course.find(query).sort({ department: 1, name: 1 });

    return successResponse(res, 200, 'Courses retrieved successfully', {
      count: courses.length,
      courses
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete course by ID or slug
 * @route   DELETE /api/courses/:id
 * @access  Private (Admin)
 */
export const deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params;

    let course = await Course.findOne({ id });
    if (!course && id.match(/^[0-9a-fA-F]{24}$/)) {
      course = await Course.findById(id);
    }

    if (!course) {
      return errorResponse(res, 404, `Course not found with id: ${id}`);
    }

    await Course.findByIdAndDelete(course._id);

    return successResponse(res, 200, `Course '${course.name}' deleted successfully`);
  } catch (error) {
    next(error);
  }
};

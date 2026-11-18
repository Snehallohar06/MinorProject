import Department from '../models/Department.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

/**
 * @desc    Create a new university department
 * @route   POST /api/departments
 * @access  Private (Admin)
 */
export const createDepartment = async (req, res, next) => {
  try {
    const { name, code, description } = req.body;

    if (!name || name.trim() === '') {
      return errorResponse(res, 400, 'Department name is required');
    }

    const trimmedName = name.trim();
    const existing = await Department.findOne({ name: trimmedName });
    if (existing) {
      return errorResponse(res, 400, `Department '${trimmedName}' already exists.`);
    }

    const department = await Department.create({
      name: trimmedName,
      code: code ? code.trim().toUpperCase() : '',
      description: description || ''
    });

    return successResponse(res, 201, 'Department created successfully', {
      department
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all departments
 * @route   GET /api/departments
 * @access  Public / Private
 */
export const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    const departmentNames = departments.map(d => d.name);

    return successResponse(res, 200, 'Departments retrieved successfully', {
      count: departments.length,
      departments,
      departmentNames
    });
  } catch (error) {
    next(error);
  }
};

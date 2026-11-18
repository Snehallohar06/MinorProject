import User from '../models/User.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

/**
 * @desc    Get all users (with optional filtering by role or search term)
 * @route   GET /api/users
 * @access  Private (Admin)
 */
export const getUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const query = {};

    if (role && role !== 'ALL') {
      query.role = role.toLowerCase();
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });

    return successResponse(res, 200, 'Users retrieved successfully', {
      count: users.length,
      users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single user by ID
 * @route   GET /api/users/:id
 * @access  Private (Admin or Self)
 */
export const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if user is admin or fetching their own profile
    if (req.user.role !== 'admin' && req.user._id.toString() !== id) {
      return errorResponse(res, 403, 'Access denied. You can only view your own user profile.');
    }

    const user = await User.findById(id).select('-password');
    if (!user) {
      return errorResponse(res, 404, `User not found with id: ${id}`);
    }

    return successResponse(res, 200, 'User retrieved successfully', { user });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user details
 * @route   PUT /api/users/:id
 * @access  Private (Admin or Self)
 */
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check permission
    if (req.user.role !== 'admin' && req.user._id.toString() !== id) {
      return errorResponse(res, 403, 'Access denied. You can only update your own user profile.');
    }

    const user = await User.findById(id);
    if (!user) {
      return errorResponse(res, 404, `User not found with id: ${id}`);
    }

    const { name, email, phone, avatar, roleTitle, role, password, studentId, wardStudentId } = req.body;

    if (name) user.name = name.trim();
    if (email) user.email = email.toLowerCase().trim();
    if (phone !== undefined) user.phone = phone;
    if (avatar) user.avatar = avatar;
    if (roleTitle !== undefined) user.roleTitle = roleTitle;
    if (studentId !== undefined) user.studentId = studentId;
    if (wardStudentId !== undefined) user.wardStudentId = wardStudentId;

    // Only admin can change role
    if (role && req.user.role === 'admin') {
      user.role = role;
    }

    // If password provided, update it
    if (password && password.length >= 6) {
      user.password = password;
    }

    await user.save();

    return successResponse(res, 200, 'User updated successfully', {
      user: {
        _id: user._id,
        id: user.studentId || user._id,
        roleId: user.role,
        role: user.role,
        name: user.name,
        email: user.email,
        username: user.username,
        roleLabel: user.roleLabel,
        roleTitle: user.roleTitle,
        avatar: user.avatar,
        phone: user.phone,
        studentId: user.studentId,
        wardStudentId: user.wardStudentId,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    next(error);
  }
};

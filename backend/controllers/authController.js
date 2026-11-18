import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, username, password, role, phone, avatar, roleTitle, studentId, wardStudentId } = req.body;

    const normalizedEmail = email.toLowerCase().trim();
    const normalizedUsername = username.toLowerCase().trim();

    // Check if user already exists
    const userExists = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }]
    });

    if (userExists) {
      return errorResponse(
        res,
        400,
        userExists.email === normalizedEmail
          ? 'An account with this email address already exists.'
          : 'An account with this username / ID already exists.'
      );
    }

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      username: normalizedUsername,
      password,
      role: role || 'student',
      phone: phone || '',
      avatar: avatar || undefined,
      roleTitle: roleTitle || '',
      studentId: studentId || (role === 'student' ? normalizedUsername.toUpperCase() : ''),
      wardStudentId: wardStudentId || ''
    });

    const token = generateToken(res, {
      id: user._id,
      role: user.role,
      email: user.email,
      username: user.username
    });

    return successResponse(res, 201, 'User registered successfully', {
      token,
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
        wardStudentId: user.wardStudentId
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { identifier, email, username, password } = req.body;
    const inputIdentifier = (identifier || email || username || '').toLowerCase().trim();

    if (!inputIdentifier || !password) {
      return errorResponse(res, 400, 'Please enter both User ID / Email and password.');
    }

    // Find user by email or username, explicitly selecting password
    const user = await User.findOne({
      $or: [{ email: inputIdentifier }, { username: inputIdentifier }]
    }).select('+password');

    if (!user) {
      return errorResponse(res, 401, 'Invalid credentials. User not found.');
    }

    // Verify password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return errorResponse(res, 401, 'Invalid credentials. Password is incorrect.');
    }

    const token = generateToken(res, {
      id: user._id,
      role: user.role,
      email: user.email,
      username: user.username
    });

    return successResponse(res, 200, 'Login successful', {
      token,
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
        wardStudentId: user.wardStudentId
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log out user & clear cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logout = async (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0)
  });

  return successResponse(res, 200, 'Logged out successfully');
};

/**
 * @desc    Get current logged in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req, res) => {
  const user = req.user;
  return successResponse(res, 200, 'Current user profile retrieved', {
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
      createdAt: user.createdAt
    }
  });
};

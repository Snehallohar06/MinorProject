import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Student from '../models/Student.js';
import PasswordResetRequest from '../models/PasswordResetRequest.js';
import { generateToken } from '../utils/generateToken.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Find a user by email, username, or studentId (case-insensitive)
 */
const findUserByIdentifier = async (rawIdentifier, includePassword = false) => {
  const trimmed = (rawIdentifier || '').trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  const exactCaseInsensitive = new RegExp(`^${escapeRegex(trimmed)}$`, 'i');

  const query = User.findOne({
    $or: [
      { email: lower },
      { username: lower },
      { studentId: exactCaseInsensitive }
    ]
  });

  if (includePassword) {
    query.select('+password');
  }

  return await query;
};

/**
 * Optionally resolve authenticated user from Bearer token or cookie without failing if absent
 */
const resolveOptionalAuthUser = async (req) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }
  if (!token) return null;

  try {
    const secret = process.env.JWT_SECRET || 'visiontrack_super_secret_jwt_key_2026_secure';
    const decoded = jwt.verify(token, secret);
    return await User.findById(decoded.id).select('-password');
  } catch {
    return null;
  }
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, username, password, role, phone, avatar, roleTitle, studentId, wardStudentId } = req.body;

    const normalizedEmail = (email || '').toLowerCase().trim();
    const userRole = role || 'student';

    // Always reject duplicate email addresses
    const existingByEmail = await User.findOne({ email: normalizedEmail });
    if (existingByEmail) {
      return errorResponse(res, 400, 'An account with this email address already exists.');
    }

    // Derive or normalize username; for parent registration, ensure uniqueness if derived/colliding
    let normalizedUsername = (username || normalizedEmail.split('@')[0].replace(/[^a-z0-9]/g, '') || 'user')
      .toLowerCase()
      .trim();

    const existingByUsername = await User.findOne({ username: normalizedUsername });
    if (existingByUsername) {
      if (userRole === 'parent') {
        normalizedUsername = `${normalizedUsername}_${Date.now().toString().slice(-5)}`;
      } else {
        return errorResponse(res, 400, 'An account with this username / ID already exists.');
      }
    }

    // Resolve canonical wardStudentId for parent accounts if provided
    let resolvedWardId = (wardStudentId || '').trim();
    let linkedStudent = null;
    if (userRole === 'parent' && resolvedWardId) {
      linkedStudent = await Student.findOne({
        id: new RegExp(`^${escapeRegex(resolvedWardId)}$`, 'i')
      });
      if (linkedStudent) {
        resolvedWardId = linkedStudent.id;
      }
    }

    // Create user (User schema pre-save hook hashes password with bcrypt)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      username: normalizedUsername,
      password,
      role: userRole,
      phone: (phone || '').trim(),
      avatar: avatar || undefined,
      roleTitle: roleTitle || '',
      studentId: studentId || (userRole === 'student' ? normalizedUsername.toUpperCase() : ''),
      wardStudentId: resolvedWardId,
      wardStudentIds: resolvedWardId ? [resolvedWardId] : []
    });

    // Keep linked Student's parentEmail synced if empty
    if (linkedStudent && !linkedStudent.parentEmail) {
      linkedStudent.parentEmail = normalizedEmail;
      if (!linkedStudent.parentName) linkedStudent.parentName = user.name;
      if (!linkedStudent.parentContact && user.phone) linkedStudent.parentContact = user.phone;
      await linkedStudent.save();
    }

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
    const { identifier, email, username, studentId, password } = req.body;
    const rawIdentifier = (identifier || email || username || studentId || '').trim();

    if (!rawIdentifier || !password) {
      return errorResponse(res, 400, 'Please enter both User ID / Email and password.');
    }

    // Find user by email, username, or studentId (case-insensitive), explicitly selecting password
    const user = await findUserByIdentifier(rawIdentifier, true);

    if (!user) {
      return errorResponse(res, 401, 'Invalid credentials. User not found.');
    }

    // Verify password with bcrypt.compare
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
      wardStudentIds: user.wardStudentIds || (user.wardStudentId ? [user.wardStudentId] : []),
      createdAt: user.createdAt
    }
  });
};

/**
 * @desc    Change password for existing user (Student, Parent/Guardian, Transport Staff, Admin)
 * @route   POST /api/auth/change-password | PUT /api/auth/change-password
 * @access  Public (requires valid identifier + current password) or Private (authenticated self)
 */
export const changePassword = async (req, res, next) => {
  try {
    const {
      identifier,
      userId,
      studentId,
      email,
      username,
      currentPassword,
      newPassword,
      confirmPassword,
      confirmNewPassword
    } = req.body;

    const rawIdentifier = (identifier || userId || studentId || email || username || '').trim();
    const confirmPwd = confirmPassword !== undefined ? confirmPassword : confirmNewPassword;

    if (!currentPassword || !newPassword || !confirmPwd) {
      return errorResponse(
        res,
        400,
        'Current password, new password, and confirmation password are required.'
      );
    }

    if (newPassword.length < 6) {
      return errorResponse(res, 400, 'New password must be at least 6 characters long.');
    }

    if (newPassword !== confirmPwd) {
      return errorResponse(res, 400, 'New password and confirm password do not match.');
    }

    if (currentPassword === newPassword) {
      return errorResponse(res, 400, 'New password must be different from your current password.');
    }

    const authUser = req.user || (await resolveOptionalAuthUser(req));
    let user = null;

    if (rawIdentifier) {
      user = await findUserByIdentifier(rawIdentifier, true);
    } else if (authUser) {
      user = await User.findById(authUser._id).select('+password');
    } else {
      return errorResponse(res, 400, 'Please provide your User ID, Student ID, or Email.');
    }

    if (!user) {
      return errorResponse(res, 404, 'Account not found. Please verify your User ID, Student ID, or Email.');
    }

    // Enforce RBAC when an authenticated session is active: non-admins can only change their own password
    if (authUser && authUser.role !== 'admin' && authUser._id.toString() !== user._id.toString()) {
      return errorResponse(res, 403, 'Access denied. You can only change your own account password.');
    }

    // Verify current password using bcrypt.compare via User model method
    const isCurrentMatch = await user.matchPassword(currentPassword);
    if (!isCurrentMatch) {
      return errorResponse(res, 401, 'Current password is incorrect. Please verify your current credentials.');
    }

    // Assign plain-text newPassword so User schema pre('save') hashes it ONCE with bcrypt
    user.password = newPassword;
    await user.save();

    return successResponse(res, 200, 'Password updated successfully. Please use your new password to log in.', {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role,
        studentId: user.studentId
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit Forgot Password / Admin-Assisted Recovery Request (No OTP/Email/SMS)
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const requestPasswordReset = async (req, res, next) => {
  try {
    const { identifier, email, username, studentId, reason } = req.body;
    const rawIdentifier = (identifier || email || username || studentId || '').trim();

    if (!rawIdentifier) {
      return errorResponse(res, 400, 'Please enter your User ID, Student ID, or Email address.');
    }

    const user = await findUserByIdentifier(rawIdentifier, false);
    if (!user) {
      return errorResponse(res, 404, 'No account found matching the provided User ID, Student ID, or Email.');
    }

    // Reuse existing pending request if one is already open for this user
    let resetRequest = await PasswordResetRequest.findOne({
      user: user._id,
      status: 'pending'
    });

    if (resetRequest) {
      resetRequest.identifier = rawIdentifier;
      if (reason && reason.trim()) {
        resetRequest.reason = reason.trim();
      }
      await resetRequest.save();
    } else {
      resetRequest = await PasswordResetRequest.create({
        user: user._id,
        identifier: rawIdentifier,
        userName: user.name,
        userEmail: user.email,
        userUsername: user.username,
        userRole: user.role,
        studentId: user.studentId || '',
        reason: (reason && reason.trim()) || 'Forgot password - requesting admin assistance',
        status: 'pending'
      });
    }

    return successResponse(
      res,
      201,
      'Password reset assistance request submitted. Please contact the Transport Administrator to verify your identity and complete the reset.',
      {
        request: {
          _id: resetRequest._id,
          identifier: resetRequest.identifier,
          userName: resetRequest.userName,
          userRole: resetRequest.userRole,
          status: resetRequest.status,
          createdAt: resetRequest.createdAt
        }
      }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin views password reset assistance requests
 * @route   GET /api/auth/password-reset-requests
 * @access  Private (Admin only)
 */
export const getPasswordResetRequests = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && ['pending', 'completed', 'rejected'].includes(status.toLowerCase())) {
      filter.status = status.toLowerCase();
    }

    const requests = await PasswordResetRequest.find(filter)
      .populate('user', 'name email username role roleLabel studentId')
      .populate('resolvedBy', 'name email username role')
      .sort({ status: -1, createdAt: -1 });

    return successResponse(res, 200, 'Password reset requests retrieved successfully', {
      count: requests.length,
      requests
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin securely resets a user's password after identity verification
 * @route   POST /api/auth/admin-reset-password
 * @access  Private (Admin only)
 */
export const adminResetPassword = async (req, res, next) => {
  try {
    const { requestId, userId, identifier, newPassword, confirmPassword, confirmNewPassword, adminNote } = req.body;
    const confirmPwd = confirmPassword !== undefined ? confirmPassword : confirmNewPassword;

    if (!newPassword || newPassword.length < 6) {
      return errorResponse(res, 400, 'New password must be at least 6 characters long.');
    }

    if (confirmPwd !== undefined && newPassword !== confirmPwd) {
      return errorResponse(res, 400, 'New password and confirm password do not match.');
    }

    let resetRequest = null;
    let targetUser = null;

    if (requestId) {
      resetRequest = await PasswordResetRequest.findById(requestId);
      if (!resetRequest) {
        return errorResponse(res, 404, 'Password reset request not found.');
      }
      targetUser = await User.findById(resetRequest.user).select('+password');
    } else if (userId) {
      targetUser = await User.findById(userId).select('+password');
    } else if (identifier) {
      targetUser = await findUserByIdentifier(identifier, true);
    } else {
      return errorResponse(res, 400, 'Please provide a requestId, userId, or account identifier.');
    }

    if (!targetUser) {
      return errorResponse(res, 404, 'Target user account not found.');
    }

    // Assign plain-text newPassword so User schema pre('save') hashes it ONCE with bcrypt
    targetUser.password = newPassword;
    await targetUser.save();

    const now = new Date();
    // Mark all pending requests for this user as completed
    await PasswordResetRequest.updateMany(
      { user: targetUser._id, status: 'pending' },
      {
        $set: {
          status: 'completed',
          resolvedBy: req.user._id,
          resolvedAt: now,
          adminNote: (adminNote && adminNote.trim()) || `Password reset by ${req.user.name}`
        }
      }
    );

    if (resetRequest && resetRequest.status !== 'completed') {
      resetRequest.status = 'completed';
      resetRequest.resolvedBy = req.user._id;
      resetRequest.resolvedAt = now;
      resetRequest.adminNote = (adminNote && adminNote.trim()) || `Password reset by ${req.user.name}`;
      await resetRequest.save();
    }

    return successResponse(
      res,
      200,
      `Password for ${targetUser.name} (${targetUser.email}) has been securely reset and saved.`,
      {
        user: {
          _id: targetUser._id,
          name: targetUser.name,
          email: targetUser.email,
          username: targetUser.username,
          role: targetUser.role,
          studentId: targetUser.studentId
        }
      }
    );
  } catch (error) {
    next(error);
  }
};

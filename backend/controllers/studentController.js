import Student from '../models/Student.js';
import User from '../models/User.js';
import BoardingRecord from '../models/BoardingRecord.js';
import Bus from '../models/Bus.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

const DEFAULT_STUDENT_PASSWORD = 'password123';

/**
 * Helper to find student by either custom university `id` (e.g. MITVPU-2024-CSE-042) or MongoDB `_id`
 */
const findStudentByIdOrMongoId = async (idParam) => {
  let student = await Student.findOne({ id: idParam });
  if (!student && idParam.match(/^[0-9a-fA-F]{24}$/)) {
    student = await Student.findById(idParam);
  }
  return student;
};

/**
 * @desc    Create a new student
 * @route   POST /api/students
 * @access  Private (Admin / Staff)
 */
export const createStudent = async (req, res, next) => {
  try {
    const studentData = { ...req.body };
    const rawStudentPassword = typeof studentData.password === 'string' ? studentData.password : '';
    const rawParentPassword = typeof studentData.parentPassword === 'string' ? studentData.parentPassword : '';
    delete studentData.password;
    delete studentData.parentPassword;

    // Generate university student ID if not provided
    let studentId = studentData.id;
    if (!studentId || studentId.trim() === '') {
      const year = new Date().getFullYear();
      const coursePrefix = (studentData.course || 'GEN').slice(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X');
      const randomNum = Math.floor(100 + Math.random() * 900);
      studentId = `MITVPU-${year}-${coursePrefix}-${randomNum}`;
    } else {
      studentId = studentId.trim();
    }

    // Check for existing student ID
    const existing = await Student.findOne({ id: studentId });
    if (existing) {
      return errorResponse(res, 400, `A student with ID '${studentId}' already exists.`);
    }

    const normalizedUsername = studentId.toLowerCase();
    const rawEmail = (studentData.email || '').trim().toLowerCase();
    const fallbackEmail = `${normalizedUsername.replace(/[^a-z0-9]/g, '')}@student.mitvpu.ac.in`;
    const studentEmail = rawEmail || fallbackEmail;
    const normalizedParentEmail = (studentData.parentEmail || '').trim().toLowerCase();
    if (rawParentPassword && rawParentPassword.length < 6) {
      return errorResponse(res, 400, 'Parent password must be at least 6 characters long.');
    }
    const studentPasswordToUse = rawStudentPassword.length >= 6 ? rawStudentPassword : DEFAULT_STUDENT_PASSWORD;
    const parentPasswordToUse = rawParentPassword.length >= 6 ? rawParentPassword : DEFAULT_STUDENT_PASSWORD;

    // Validate existing parent email role conflict before creating records
    if (normalizedParentEmail) {
      const conflictUser = await User.findOne({ email: normalizedParentEmail });
      if (conflictUser && conflictUser.role !== 'parent') {
        return errorResponse(
          res,
          400,
          `Parent email '${normalizedParentEmail}' is already registered under a '${conflictUser.role}' account.`
        );
      }
    }

    const newStudent = await Student.create({
      ...studentData,
      id: studentId,
      email: studentEmail,
      parentEmail: normalizedParentEmail,
      avatar:
        studentData.avatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      status: studentData.status || 'Active',
      currentTripStatus: studentData.currentTripStatus || 'Pending',
      lastBoardingTime: studentData.lastBoardingTime || '—',
      lastDepartureTime: studentData.lastDepartureTime || '—'
    });

    // Provision MongoDB User account for student with bcrypt-hashed password
    // Never overwrite an existing user's password
    const existingUser = await User.findOne({
      $or: [
        { email: studentEmail },
        { username: normalizedUsername },
        { studentId: studentId }
      ]
    });

    if (!existingUser) {
      await User.create({
        name: newStudent.name,
        email: studentEmail,
        username: normalizedUsername,
        password: studentPasswordToUse,
        role: 'student',
        roleLabel: 'University Student',
        roleTitle: [newStudent.course, newStudent.semester, newStudent.academicYear]
          .filter(Boolean)
          .join(' • '),
        avatar: newStudent.avatar,
        phone: newStudent.phone || '',
        studentId: newStudent.id
      });
    }

    // Provision or link parent User account if parentEmail was provided during student creation
    let parentCreatedOrLinked = null;
    if (normalizedParentEmail) {
      const existingParentUser = await User.findOne({ email: normalizedParentEmail });
      if (existingParentUser) {
        if (existingParentUser.role === 'parent') {
          if (!Array.isArray(existingParentUser.wardStudentIds)) {
            existingParentUser.wardStudentIds = [];
          }
          if (!existingParentUser.wardStudentIds.includes(newStudent.id)) {
            existingParentUser.wardStudentIds.push(newStudent.id);
          }
          if (!existingParentUser.wardStudentId) {
            existingParentUser.wardStudentId = newStudent.id;
          }
          await existingParentUser.save();
          parentCreatedOrLinked = { email: existingParentUser.email, created: false, linked: true };
        }
      } else {
        const baseParentUsername = (normalizedParentEmail.split('@')[0].replace(/[^a-z0-9]/g, '') || 'parent').toLowerCase();
        const usernameTaken = await User.findOne({ username: baseParentUsername });
        const parentUsername = usernameTaken ? `${baseParentUsername}_${Date.now().toString().slice(-5)}` : baseParentUsername;

        const createdParent = await User.create({
          name: (newStudent.parentName || '').trim() || 'Parent / Guardian',
          email: normalizedParentEmail,
          username: parentUsername,
          password: parentPasswordToUse,
          role: 'parent',
          roleLabel: 'Parent / Guardian',
          phone: newStudent.parentContact || '',
          wardStudentId: newStudent.id,
          wardStudentIds: [newStudent.id]
        });
        parentCreatedOrLinked = { email: createdParent.email, password: parentPasswordToUse, created: true, linked: true };
      }
    }

    return successResponse(res, 201, 'Student created successfully', {
      student: newStudent,
      loginCredentials: {
        email: studentEmail,
        password: studentPasswordToUse,
        ...(parentCreatedOrLinked ? { parent: parentCreatedOrLinked } : {}),
        note: 'Student can log in with these credentials. Password should be changed after first login.'
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all students with query filters
 * @route   GET /api/students
 * @access  Private
 */
export const getStudents = async (req, res, next) => {
  try {
    const {
      search,
      course,
      department,
      academicYear,
      semester,
      bus,
      status
    } = req.query;

    const query = {};

    if (course && course !== 'ALL') {
      query.course = course;
    }

    if (department && department !== 'ALL') {
      query.department = department;
    }

    if (academicYear && academicYear !== 'ALL') {
      query.academicYear = academicYear;
    }

    if (semester && semester !== 'ALL') {
      query.semester = semester;
    }

    if (bus && bus !== 'ALL') {
      query.assignedBus = bus;
    }

    if (status && status !== 'ALL') {
      query.status = status;
    }

    if (search && search.trim() !== '') {
      const s = search.trim();
      query.$or = [
        { name: { $regex: s, $options: 'i' } },
        { id: { $regex: s, $options: 'i' } },
        { course: { $regex: s, $options: 'i' } },
        { department: { $regex: s, $options: 'i' } },
        { pickupStop: { $regex: s, $options: 'i' } },
        { assignedRoute: { $regex: s, $options: 'i' } }
      ];
    }

    const students = await Student.find(query).sort({ createdAt: -1 });

    return successResponse(res, 200, 'Students retrieved successfully', {
      count: students.length,
      students
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single student by ID
 * @route   GET /api/students/:id
 * @access  Private
 */
export const getStudentById = async (req, res, next) => {
  try {
    const student = await findStudentByIdOrMongoId(req.params.id);

    if (!student) {
      return errorResponse(res, 404, `Student not found with ID: ${req.params.id}`);
    }

    return successResponse(res, 200, 'Student retrieved successfully', {
      student
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update student details
 * @route   PUT /api/students/:id
 * @access  Private (Admin / Staff)
 */
export const updateStudent = async (req, res, next) => {
  try {
    const student = await findStudentByIdOrMongoId(req.params.id);

    if (!student) {
      return errorResponse(res, 404, `Student not found with ID: ${req.params.id}`);
    }

    // Never allow student detail updates to overwrite passwords
    const updatePayload = { ...req.body };
    delete updatePayload.password;

    const updated = await Student.findByIdAndUpdate(student._id, updatePayload, {
      new: true,
      runValidators: true
    });

    return successResponse(res, 200, 'Student updated successfully', {
      student: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete student
 * @route   DELETE /api/students/:id
 * @access  Private (Admin)
 */
export const deleteStudent = async (req, res, next) => {
  try {
    const student = await findStudentByIdOrMongoId(req.params.id);

    if (!student) {
      return errorResponse(res, 404, `Student not found with ID: ${req.params.id}`);
    }

    await Student.findByIdAndDelete(student._id);

    return successResponse(res, 200, `Student ${student.name} (${student.id}) deleted successfully`);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle or update student status (Active / Inactive)
 * @route   PATCH /api/students/:id/status
 * @access  Private (Admin / Staff)
 */
export const toggleStudentStatus = async (req, res, next) => {
  try {
    const student = await findStudentByIdOrMongoId(req.params.id);

    if (!student) {
      return errorResponse(res, 404, `Student not found with ID: ${req.params.id}`);
    }

    if (req.body.status) {
      student.status = req.body.status;
    } else {
      student.status = student.status === 'Active' ? 'Inactive' : 'Active';
    }

    await student.save();

    return successResponse(res, 200, `Student status updated to ${student.status}`, {
      student
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get profile for currently logged-in student
 * @route   GET /api/students/me
 * @access  Private (Student / Admin)
 */
export const getMyProfile = async (req, res, next) => {
  try {
    const studentId = req.user.studentId || req.user.username;
    let student = await Student.findOne({
      $or: [
        { id: studentId },
        { id: (studentId || '').toUpperCase() },
        { email: req.user.email }
      ]
    });

    if (!student && req.user.role === 'admin') {
      student = await Student.findOne();
    }

    if (!student) {
      return errorResponse(res, 404, 'No student record associated with this account.');
    }

    const bus = await Bus.findOne({ id: student.assignedBus }) || null;

    return successResponse(res, 200, 'Student profile retrieved successfully', {
      student,
      bus
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get travel history for currently logged-in student
 * @route   GET /api/students/me/travel-history
 * @access  Private (Student)
 */
export const getMyTravelHistory = async (req, res, next) => {
  try {
    const studentId = req.user.studentId || req.user.username.toUpperCase();

    const records = await BoardingRecord.find({
      $or: [
        { studentId: studentId },
        { studentId: req.user.username }
      ]
    }).sort({ createdAt: -1 });

    return successResponse(res, 200, 'Student travel history retrieved successfully', {
      count: records.length,
      studentId,
      travelHistory: records
    });
  } catch (error) {
    next(error);
  }
};

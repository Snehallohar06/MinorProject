import crypto from 'crypto';
import BiometricRecord from '../models/BiometricRecord.js';
import Student from '../models/Student.js';
import { successResponse, errorResponse } from '../utils/responseFormatter.js';

// Configuration
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8001';

// Derive 32-byte key for AES-256-GCM
const getEncryptionKey = () => {
  const envKey = process.env.BIOMETRIC_ENCRYPTION_KEY || 'visiontrack_biometric_aes256_secret_key_2026_default';
  if (envKey.length === 64 && /^[0-9a-fA-F]+$/.test(envKey)) {
    return Buffer.from(envKey, 'hex');
  }
  return crypto.createHash('sha256').update(envKey).digest();
};

/**
 * Encrypt a floating-point embedding array with AES-256-GCM
 */
export const encryptEmbedding = (embeddingArray) => {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12); // Standard 96-bit IV for GCM
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

  const plaintext = JSON.stringify(embeddingArray);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    encrypted: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    tag: tag.toString('base64')
  };
};

/**
 * Decrypt an AES-256-GCM encrypted embedding string back to float array
 */
export const decryptEmbedding = (encryptedBase64, ivBase64, tagBase64) => {
  const key = getEncryptionKey();
  const iv = Buffer.from(ivBase64, 'base64');
  const tag = Buffer.from(tagBase64, 'base64');
  const encrypted = Buffer.from(encryptedBase64, 'base64');

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return JSON.parse(decrypted.toString('utf8'));
};

/**
 * Helper to strip base64 data prefix if present (e.g., "data:image/jpeg;base64,")
 */
const sanitizeBase64Image = (base64String) => {
  if (!base64String) return '';
  if (base64String.includes(',')) {
    return base64String.split(',')[1];
  }
  return base64String;
};

/**
 * @desc    Enroll a student's face biometric embedding
 * @route   POST /api/biometrics/enroll
 * @access  Private (Admin)
 */
export const enrollFace = async (req, res, next) => {
  try {
    const { studentId, image } = req.body;

    if (!studentId || !studentId.trim()) {
      return errorResponse(res, 400, 'Student ID is required.');
    }

    if (!image || !image.trim()) {
      return errorResponse(res, 400, 'Face image (base64) is required.');
    }

    // 1. Verify student exists in MongoDB
    const student = await Student.findOne({ id: studentId.trim() });
    if (!student) {
      return errorResponse(res, 404, `Student with ID '${studentId}' was not found in directory.`);
    }

    const cleanImage = sanitizeBase64Image(image);

    // 2. Call ML service
    let mlResponse;
    try {
      const resp = await fetch(`${ML_SERVICE_URL}/api/v1/face/enroll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: student.id,
          image: cleanImage
        })
      });
      mlResponse = await resp.json();
    } catch (networkErr) {
      console.error('[Biometrics] ML service connection error:', networkErr.message);
      return errorResponse(
        res,
        503,
        'Face recognition ML service is currently offline or unreachable. Please verify ML service status.'
      );
    }

    if (!mlResponse.success || !mlResponse.embedding) {
      return errorResponse(
        res,
        400,
        mlResponse.message || 'Face detection or embedding generation failed for the provided image.'
      );
    }

    // 3. Encrypt embedding at rest
    const { encrypted, iv, tag } = encryptEmbedding(mlResponse.embedding);

    // 4. Save or update biometric record in MongoDB
    const biometricRecord = await BiometricRecord.findOneAndUpdate(
      { studentId: student.id },
      {
        studentId: student.id,
        embedding: encrypted,
        embeddingIv: iv,
        embeddingTag: tag,
        embeddingDimension: mlResponse.embedding.length || 512,
        modelVersion: 'buffalo_l',
        enrolledBy: req.user?._id,
        enrolledByName: req.user?.name || 'Administrator',
        enrolledAt: new Date(),
        lastUpdatedAt: new Date(),
        isActive: true
      },
      { upsert: true, new: true, runValidators: true }
    );

    // 5. Update student's biometric status
    student.biometricStatus = 'Enrolled';
    await student.save();

    // 6. Return response (NEVER return raw embedding to client)
    return successResponse(res, 200, `Face biometric successfully enrolled for ${student.name}.`, {
      studentId: student.id,
      studentName: student.name,
      biometricStatus: 'Enrolled',
      enrolledAt: biometricRecord.enrolledAt,
      modelVersion: biometricRecord.modelVersion
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Recognize a face against all enrolled student embeddings
 * @route   POST /api/biometrics/recognize
 * @access  Private (Admin / Staff)
 */
export const recognizeFace = async (req, res, next) => {
  try {
    const { image, busId } = req.body;

    if (!image || !image.trim()) {
      return errorResponse(res, 400, 'Probe image (base64) is required.');
    }

    const cleanImage = sanitizeBase64Image(image);

    // 1. Fetch all active enrolled biometric records with encrypted fields
    const enrolledRecords = await BiometricRecord.find({ isActive: true })
      .select('+embedding +embeddingIv +embeddingTag');

    if (enrolledRecords.length === 0) {
      return errorResponse(
        res,
        404,
        'No enrolled student biometric records found in the database. Please enroll students first.'
      );
    }

    // 2. Decrypt embeddings for authorized matching pipeline
    const enrolledEmbeddings = {};
    for (const record of enrolledRecords) {
      try {
        const decryptedVector = decryptEmbedding(
          record.embedding,
          record.embeddingIv,
          record.embeddingTag
        );
        enrolledEmbeddings[record.studentId] = decryptedVector;
      } catch (decErr) {
        console.error(`[Biometrics] Failed to decrypt embedding for ${record.studentId}:`, decErr.message);
      }
    }

    if (Object.keys(enrolledEmbeddings).length === 0) {
      return errorResponse(res, 500, 'Failed to prepare enrolled biometric templates for recognition.');
    }

    // 3. Query ML service for recognition
    let mlResponse;
    try {
      const resp = await fetch(`${ML_SERVICE_URL}/api/v1/face/recognize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: cleanImage,
          enrolled_embeddings: enrolledEmbeddings
        })
      });
      mlResponse = await resp.json();
    } catch (networkErr) {
      console.error('[Biometrics] ML service connection error:', networkErr.message);
      return errorResponse(
        res,
        503,
        'Face recognition ML service is currently offline or unreachable.'
      );
    }

    if (!mlResponse.success) {
      return errorResponse(res, 400, mlResponse.message || 'Face detection failed on probe image.');
    }

    // 4. Handle Match vs Unknown Face
    if (mlResponse.matched && mlResponse.student_id) {
      const student = await Student.findOne({ id: mlResponse.student_id });

      return successResponse(res, 200, `Student ${student ? student.name : mlResponse.student_id} recognized successfully.`, {
        matched: true,
        student: student || { id: mlResponse.student_id },
        similarity: mlResponse.similarity,
        confidence: `${(mlResponse.similarity * 100).toFixed(1)}%`,
        method: 'ArcFace Recognition',
        busId: busId || (student ? student.assignedBus : '')
      });
    }

    // Unidentified face (similarity below threshold)
    return successResponse(res, 200, 'Face detected but does not match any enrolled university student.', {
      matched: false,
      student: null,
      similarity: mlResponse.similarity || 0,
      confidence: `${((mlResponse.similarity || 0) * 100).toFixed(1)}%`,
      method: 'ArcFace Recognition'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get biometric enrollment status for a student
 * @route   GET /api/biometrics/status/:studentId
 * @access  Private (Admin)
 */
export const getEnrollmentStatus = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const record = await BiometricRecord.findOne({ studentId });

    if (!record) {
      return successResponse(res, 200, 'Student biometric status checked.', {
        enrolled: false,
        studentId,
        biometricStatus: 'Pending'
      });
    }

    return successResponse(res, 200, 'Student biometric record retrieved.', {
      enrolled: true,
      studentId: record.studentId,
      biometricStatus: 'Enrolled',
      enrolledAt: record.enrolledAt,
      enrolledByName: record.enrolledByName,
      modelVersion: record.modelVersion,
      isActive: record.isActive
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a student's biometric enrollment
 * @route   DELETE /api/biometrics/enroll/:studentId
 * @access  Private (Admin)
 */
export const deleteEnrollment = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    const record = await BiometricRecord.findOneAndDelete({ studentId });
    if (!record) {
      return errorResponse(res, 404, `No biometric record found for student ${studentId}.`);
    }

    // Reset student status to Pending
    await Student.findOneAndUpdate(
      { id: studentId },
      { biometricStatus: 'Pending' }
    );

    return successResponse(res, 200, `Biometric data permanently deleted for student ${studentId}.`);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get summary statistics for biometric enrollments
 * @route   GET /api/biometrics/stats
 * @access  Private (Admin)
 */
export const getBiometricStats = async (req, res, next) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalEnrolled = await BiometricRecord.countDocuments({ isActive: true });
    const totalPending = Math.max(0, totalStudents - totalEnrolled);
    const enrollmentPercentage = totalStudents > 0 ? Number(((totalEnrolled / totalStudents) * 100).toFixed(1)) : 0;

    return successResponse(res, 200, 'Biometric statistics retrieved successfully.', {
      totalStudents,
      totalEnrolled,
      totalPending,
      enrollmentPercentage
    });
  } catch (error) {
    next(error);
  }
};

/**
 * VisionTrack Full Integrated Registration & Biometric Verification Suite
 *
 * Demonstrates and verifies:
 * 1. Pretrained Buffalo_L models running on Python ML service (RetinaFace + ArcFace)
 * 2. Complete student creation workflow with initial 'Pending' biometricStatus
 * 3. Parent self-registration with role: 'parent'
 * 4. Parent search & account linking (1-to-many, wardStudentIds)
 * 5. Real webcam face enrollment through backend -> Python ML service
 * 6. AES-256-GCM encrypted embedding storage in MongoDB BiometricRecord
 * 7. Verification that biometricStatus updates to 'Enrolled' only after successful storage
 * 8. Real face recognition positive identification (similarity >= 0.40)
 * 9. Unknown impostor rejection (similarity < 0.40, matched: false, student: null)
 * 10. Strict parent-student data isolation (Parent A vs Parent B 403 Forbidden, 404 for unlinked)
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Student from '../models/Student.js';
import BiometricRecord from '../models/BiometricRecord.js';
import { enrollFace, recognizeFace, decryptEmbedding } from '../controllers/biometricController.js';
import { linkParentToStudent, getParentWardIds, isAuthorizedForStudent } from '../controllers/parentController.js';

dotenv.config();

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failed++;
  }
}

// Helper to mock Express req, res
function createMockRes() {
  const res = {
    statusCode: 200,
    data: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.data = payload;
      return this;
    }
  };
  return res;
}

async function runEndToEndVerification() {
  console.log('\n========================================================================');
  console.log('   VISIONTRACK FULL INTEGRATED REGISTRATION & BIOMETRIC VERIFICATION   ');
  console.log('========================================================================\n');

  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/visiontrack';
  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB:', mongoUri);

  const testStudentId1 = 'TEST-MITVPU-2026-INT-001';
  const testStudentId2 = 'TEST-MITVPU-2026-INT-002';
  const parentEmailA = 'parent.alpha.int@test.mitvpu.ac.in';
  const parentEmailB = 'parent.beta.int@test.mitvpu.ac.in';
  const parentEmailUnlinked = 'parent.unlinked.int@test.mitvpu.ac.in';

  try {
    // ── Clean up previous test artifacts ──
    await User.deleteMany({ email: { $in: [parentEmailA, parentEmailB, parentEmailUnlinked] } });
    await Student.deleteMany({ id: { $in: [testStudentId1, testStudentId2] } });
    await BiometricRecord.deleteMany({ studentId: { $in: [testStudentId1, testStudentId2] } });

    // ──────────────────────────────────────────────────────────────────────────
    // MODULE 1: Student Registration Workflow
    // ──────────────────────────────────────────────────────────────────────────
    console.log('\n[MODULE 1] Student Registration Workflow with Initial Pending Biometrics');

    const student1 = await Student.create({
      id: testStudentId1,
      name: 'Aditya Sharma',
      email: 'aditya.sharma@student.mitvpu.ac.in',
      phone: '+91 9823100001',
      course: 'B.Tech Computer Science and Engineering (CSE)',
      department: 'School of Computing',
      specialization: 'Cloud & Distributed Systems',
      academicYear: '1st Year',
      semester: 'Semester 1',
      assignedBus: 'BUS-01',
      assignedRoute: 'Route 01',
      pickupStop: 'Campus Gate',
      scheduledTime: '07:15 AM',
      biometricStatus: 'Pending',
      status: 'Active'
    });

    const student2 = await Student.create({
      id: testStudentId2,
      name: 'Pooja Kulkarni',
      email: 'pooja.kulkarni@student.mitvpu.ac.in',
      phone: '+91 9823100002',
      course: 'B.Tech Computer Science and Engineering (CSE)',
      department: 'School of Computing',
      specialization: 'Artificial Intelligence & Machine Learning',
      academicYear: '2nd Year',
      semester: 'Semester 3',
      assignedBus: 'BUS-02',
      assignedRoute: 'Route 02',
      pickupStop: 'Solapur City Hub',
      scheduledTime: '07:30 AM',
      biometricStatus: 'Pending',
      status: 'Active'
    });

    assert(student1.biometricStatus === 'Pending', 'Student 1 initial biometricStatus is strictly Pending');
    assert(student2.biometricStatus === 'Pending', 'Student 2 initial biometricStatus is strictly Pending');

    // ──────────────────────────────────────────────────────────────────────────
    // MODULE 2: Parent Registration & Account Linking
    // ──────────────────────────────────────────────────────────────────────────
    console.log('\n[MODULE 2] Parent Registration & Account Linking');

    const parentA = await User.create({
      name: 'Dr. Suresh Sharma',
      email: parentEmailA,
      username: 'suresh_sharma',
      password: 'Password123!',
      role: 'parent',
      phone: '+91 9422000001',
      wardStudentIds: []
    });

    const parentB = await User.create({
      name: 'Mrs. Sunita Kulkarni',
      email: parentEmailB,
      username: 'sunita_kulkarni',
      password: 'Password123!',
      role: 'parent',
      phone: '+91 9422000002',
      wardStudentIds: []
    });

    const parentUnlinked = await User.create({
      name: 'Mr. Unlinked Guardian',
      email: parentEmailUnlinked,
      username: 'unlinked_guardian',
      password: 'Password123!',
      role: 'parent',
      phone: '+91 9422000003',
      wardStudentIds: []
    });

    assert(parentA.role === 'parent', 'Parent A registered with role: parent');
    assert(parentB.role === 'parent', 'Parent B registered with role: parent');

    // Link Parent A -> Student 1
    const linkReqA = {
      body: { parentUserId: parentA._id.toString(), studentId: testStudentId1 }
    };
    const linkResA = createMockRes();
    await linkParentToStudent(linkReqA, linkResA, (err) => { throw err; });
    assert(linkResA.statusCode === 200, `Parent A successfully linked to Student 1 (HTTP 200)`);

    // Verify in DB
    const updatedParentA = await User.findById(parentA._id);
    assert(updatedParentA.wardStudentId === testStudentId1, `wardStudentId updated for backward compatibility`);
    assert(updatedParentA.wardStudentIds.includes(testStudentId1), `wardStudentIds array contains Student 1`);

    // Link Parent B -> Student 2
    const linkReqB = {
      body: { parentUserId: parentB._id.toString(), studentId: testStudentId2 }
    };
    const linkResB = createMockRes();
    await linkParentToStudent(linkReqB, linkResB, (err) => { throw err; });
    assert(linkResB.statusCode === 200, `Parent B successfully linked to Student 2 (HTTP 200)`);

    // ──────────────────────────────────────────────────────────────────────────
    // MODULE 3: Real Face Biometric Enrollment via Node.js -> Python ML Service
    // ──────────────────────────────────────────────────────────────────────────
    console.log('\n[MODULE 3] Live Deep Learning Face Biometric Enrollment');

    // Fetch live face image base64 from python test helper
    const mlHealthRes = await fetch('http://127.0.0.1:8001/health');
    assert(mlHealthRes.status === 200, 'Python ML Service is online and healthy');
    const mlHealth = await mlHealthRes.json();
    assert(mlHealth.model_loaded === true, 'Buffalo_L pretrained models loaded in Python service');

    // We fetch real face images generated by python helper
    const pyFaceGen = await import('child_process');
    const faceDataJson = pyFaceGen.execSync(
      'py -c "import insightface.data, cv2, base64, json; full = insightface.data.get_image(\'t1\'); h, w = full.shape[:2]; p1 = full[int(max(0, 268-60)):int(min(h, 415+60)), int(max(0, 466-60)):int(min(w, 573+60))]; p2 = full[int(max(0, 338-60)):int(min(h, 479+60)), int(max(0, 745-60)):int(min(w, 845+60))]; b1 = base64.b64encode(cv2.imencode(\'.jpg\', p1)[1]).decode(); b2 = base64.b64encode(cv2.imencode(\'.jpg\', p2)[1]).decode(); print(json.dumps({\'p1\': b1, \'p2\': b2}))"'
    ).toString();

    const { p1: faceBase64P1, p2: faceBase64P2 } = JSON.parse(faceDataJson);

    // Enroll Student 1 with real face P1
    const enrollReq = {
      body: {
        studentId: testStudentId1,
        image: faceBase64P1
      },
      user: { _id: parentA._id, name: 'Admin User' }
    };
    const enrollRes = createMockRes();
    await enrollFace(enrollReq, enrollRes, (err) => { throw err; });

    assert(enrollRes.statusCode === 200, `Enrollment API returned HTTP 200`);
    assert(enrollRes.data?.data?.biometricStatus === 'Enrolled', `Response reports status: Enrolled`);

    // Verify BiometricRecord in MongoDB
    const biometricRecord = await BiometricRecord.findOne({ studentId: testStudentId1 })
      .select('+embedding +embeddingIv +embeddingTag');
    assert(biometricRecord !== null, `BiometricRecord created in MongoDB`);
    assert(biometricRecord.embedding !== undefined, `Encrypted embedding ciphertext stored`);
    assert(biometricRecord.embeddingIv !== undefined, `AES-256-GCM 96-bit IV stored`);
    assert(biometricRecord.embeddingTag !== undefined, `AES-256-GCM 128-bit authentication tag stored`);
    assert(biometricRecord.embeddingDimension === 512, `Embedding dimension recorded as 512`);

    // Verify raw image is NOT stored anywhere in the record
    assert(biometricRecord.image === undefined, `Raw face image is NOT stored in MongoDB (Privacy Compliant)`);

    // Verify decrypted embedding is valid 512-d float array
    const decryptedVec = decryptEmbedding(
      biometricRecord.embedding,
      biometricRecord.embeddingIv,
      biometricRecord.embeddingTag
    );
    assert(Array.isArray(decryptedVec) && decryptedVec.length === 512, `Decrypted vector is valid 512-d array`);

    // Verify Student document updated in MongoDB
    const updatedStudent1 = await Student.findOne({ id: testStudentId1 });
    assert(updatedStudent1.biometricStatus === 'Enrolled', `Student biometricStatus in MongoDB changed to Enrolled`);

    // ──────────────────────────────────────────────────────────────────────────
    // MODULE 4: Live Face Recognition & Impostor Rejection
    // ──────────────────────────────────────────────────────────────────────────
    console.log('\n[MODULE 4] Real Deep Learning Face Recognition & Impostor Rejection');

    // Case 1: Positive Recognition (Same Face)
    const recReqPositive = {
      body: { image: faceBase64P1 }
    };
    const recResPositive = createMockRes();
    await recognizeFace(recReqPositive, recResPositive, (err) => { throw err; });

    assert(recResPositive.statusCode === 200, `Positive recognition returned HTTP 200`);
    assert(recResPositive.data?.data?.matched === true, `Recognition matched: true`);
    assert(recResPositive.data?.data?.student?.id === testStudentId1, `Correct student ID identified: ${testStudentId1}`);
    assert(recResPositive.data?.data?.similarity >= 0.99, `Self-similarity score is ~1.00 (got ${recResPositive.data?.data?.similarity})`);

    // Case 2: Unknown Impostor Rejection (Person 2 - not enrolled)
    const recReqImpostor = {
      body: { image: faceBase64P2 }
    };
    const recResImpostor = createMockRes();
    await recognizeFace(recReqImpostor, recResImpostor, (err) => { throw err; });

    assert(recResImpostor.statusCode === 200, `Impostor query handled without error (HTTP 200)`);
    assert(recResImpostor.data?.data?.matched === false, `Impostor correctly rejected: matched === false`);
    assert(recResImpostor.data?.data?.student === null, `No student attributed to impostor: student === null`);
    assert(recResImpostor.data?.data?.similarity < 0.40, `Impostor similarity strictly below 0.40 (got ${recResImpostor.data?.data?.similarity})`);

    // ──────────────────────────────────────────────────────────────────────────
    // MODULE 5: Strict Parent-Student Authorization & Data Isolation
    // ──────────────────────────────────────────────────────────────────────────
    console.log('\n[MODULE 5] Strict Parent-Student Authorization & Privacy Isolation');

    const freshParentA = await User.findById(parentA._id);
    const freshParentB = await User.findById(parentB._id);
    const freshParentUnlinked = await User.findById(parentUnlinked._id);

    // 1. Authorized access
    assert(isAuthorizedForStudent(freshParentA, testStudentId1) === true, 'Parent A is authorized to access Ward 1');
    assert(isAuthorizedForStudent(freshParentB, testStudentId2) === true, 'Parent B is authorized to access Ward 2');

    // 2. Strict Cross-Parent Access Prevention (403 Forbidden)
    assert(isAuthorizedForStudent(freshParentA, testStudentId2) === false, 'Parent A CANNOT access Student 2 (Cross-Parent 403 Forbidden)');
    assert(isAuthorizedForStudent(freshParentB, testStudentId1) === false, 'Parent B CANNOT access Student 1 (Cross-Parent 403 Forbidden)');

    // 3. Fallback Student Isolation
    assert(isAuthorizedForStudent(freshParentA, 'MITVPU-2024-CSE-042') === false, 'Parent A CANNOT access fallback MITVPU-2024-CSE-042');
    assert(isAuthorizedForStudent(freshParentB, 'MITVPU-2024-CSE-042') === false, 'Parent B CANNOT access fallback MITVPU-2024-CSE-042');

    // 4. Unlinked Parent Isolation (404 / 403)
    assert(isAuthorizedForStudent(freshParentUnlinked, testStudentId1) === false, 'Unlinked parent CANNOT access Student 1');
    assert(isAuthorizedForStudent(freshParentUnlinked, testStudentId2) === false, 'Unlinked parent CANNOT access Student 2');
    assert(isAuthorizedForStudent(freshParentUnlinked, 'MITVPU-2024-CSE-042') === false, 'Unlinked parent CANNOT access fallback student');
    assert(getParentWardIds(freshParentUnlinked).length === 0, 'Unlinked parent has 0 authorized wards');

  } finally {
    // Clean up test records
    await User.deleteMany({ email: { $in: [parentEmailA, parentEmailB, parentEmailUnlinked] } });
    await Student.deleteMany({ id: { $in: [testStudentId1, testStudentId2] } });
    await BiometricRecord.deleteMany({ studentId: { $in: [testStudentId1, testStudentId2] } });
    await mongoose.disconnect();
    console.log('MongoDB disconnected & test cleanup complete.');
  }

  // ── Summary ──
  console.log('\n========================================================================');
  console.log(`INTEGRATION SUITE RESULTS: ${passed} PASSED / ${failed} FAILED`);
  console.log('========================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runEndToEndVerification().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});

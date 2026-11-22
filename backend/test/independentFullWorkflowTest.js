/**
 * Independent End-to-End Live Workflow Verification Script
 * 
 * Verifies live HTTP endpoints:
 * 1. Admin Login (POST /api/auth/login)
 * 2. Student Registration in MongoDB (POST /api/students)
 * 3. Initial biometric status is strictly 'Pending' in MongoDB
 * 4. Parent Registration (POST /api/auth/register)
 * 5. Parent Account Linking (POST /api/parents/link)
 * 6. Live Face Enrollment via Node -> Python DL Service (POST /api/biometrics/enroll)
 * 7. Verification of AES-256-GCM encryption in MongoDB BiometricRecord
 * 8. Verification of student status update to 'Enrolled' in MongoDB
 * 9. Real Face Recognition Positive Match (POST /api/biometrics/recognize)
 * 10. Unknown Impostor Face Rejection (POST /api/biometrics/recognize)
 * 11. Boarding Record Creation (POST /api/boarding)
 * 12. Verification of duplicate boarding prevention (POST /api/boarding -> 409)
 * 13. Parent Login & Dashboard Data Retrieval (POST /api/auth/login -> GET /api/parent/dashboard)
 * 14. Strict Cross-Parent Isolation Verification (Parent B cannot see Student A)
 * 15. Clean MongoDB teardown of test records
 */

import fs from 'fs';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from '../models/Student.js';
import User from '../models/User.js';
import BiometricRecord from '../models/BiometricRecord.js';
import BoardingRecord from '../models/BoardingRecord.js';

dotenv.config();

const API_BASE = 'http://localhost:5000/api';
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/visiontrack';

const TEST_STUDENT_ID = 'E2E-TEST-2026-001';
const TEST_PARENT_EMAIL = 'e2e.parent.audit@test.mitvpu.ac.in';
const TEST_IMPOSTOR_PARENT = 'e2e.impostor.parent@test.mitvpu.ac.in';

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

async function run() {
  console.log('\n========================================================================');
  console.log('   INDEPENDENT LIVE END-TO-END WORKFLOW & DATA PERSISTENCE AUDIT        ');
  console.log('========================================================================\n');

  await mongoose.connect(mongoUri);
  console.log(`[DB] Connected to MongoDB: ${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}`);

  // Clean any previous artifacts
  await Student.deleteMany({ id: TEST_STUDENT_ID });
  await User.deleteMany({ email: { $in: [TEST_PARENT_EMAIL, TEST_IMPOSTOR_PARENT] } });
  await BiometricRecord.deleteMany({ studentId: TEST_STUDENT_ID });
  await BoardingRecord.deleteMany({ studentId: TEST_STUDENT_ID });

  const faces = JSON.parse(fs.readFileSync('test/e2e_faces.json', 'utf8'));

  try {
    // ── STEP 1: Admin Authentication ──
    console.log('\n[STEP 1] Admin Authentication');
    const adminLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@mitvpu.ac.in', password: 'password123' })
    });
    const adminLoginData = await adminLoginRes.json();
    assert(adminLoginRes.status === 200, 'Admin login succeeded (HTTP 200)');
    const adminToken = adminLoginData.data?.token;
    assert(Boolean(adminToken), 'Admin JWT acquired');

    const adminHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`
    };

    // ── STEP 2: Student Registration ──
    console.log('\n[STEP 2] Student Registration in MongoDB');
    const createStudentRes = await fetch(`${API_BASE}/students`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        id: TEST_STUDENT_ID,
        name: 'Pranav Deshmukh (Audit Test)',
        email: 'pranav.deshmukh@student.mitvpu.ac.in',
        phone: '+91 9822001122',
        course: 'B.Tech Computer Science and Engineering (CSE)',
        department: 'School of Computing',
        specialization: 'Cloud & Distributed Systems',
        academicYear: '2nd Year',
        semester: 'Semester 3',
        assignedBus: 'BUS-01',
        assignedRoute: 'Route 01',
        pickupStop: 'Vimantal Gate',
        scheduledTime: '07:15 AM',
        status: 'Active'
      })
    });
    const createStudentData = await createStudentRes.json();
    assert(createStudentRes.status === 201, 'Student created via API (HTTP 201)');

    // Direct MongoDB verification of student creation
    const dbStudent = await Student.findOne({ id: TEST_STUDENT_ID });
    assert(dbStudent !== null, 'Student record verified in MongoDB database');
    assert(dbStudent.biometricStatus === 'Pending', 'Student initial biometricStatus in MongoDB is strictly Pending');
    assert(dbStudent.name === 'Pranav Deshmukh (Audit Test)', 'Student name verified in MongoDB');

    // ── STEP 3: Parent Registration & Account Linking ──
    console.log('\n[STEP 3] Parent Registration & Account Linking');
    const regParentRes = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Suresh Deshmukh',
        email: TEST_PARENT_EMAIL,
        username: 'suresh_parent_audit',
        password: 'password123',
        role: 'parent',
        roleLabel: 'Parent / Guardian',
        phone: '+91 9822009988'
      })
    });
    const regParentData = await regParentRes.json();
    assert(regParentRes.status === 201, 'Parent user registered via API (HTTP 201)');
    const parentUserId = regParentData.data?.user?.id || regParentData.data?.user?._id;

    // Link parent to student
    const linkRes = await fetch(`${API_BASE}/parents/link`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        parentUserId,
        studentId: TEST_STUDENT_ID
      })
    });
    const linkData = await linkRes.json();
    assert(linkRes.status === 200, 'Parent successfully linked to student via API (HTTP 200)');

    // Verify parent in MongoDB has wardStudentId and wardStudentIds
    const dbParent = await User.findById(parentUserId);
    assert(dbParent.wardStudentId === TEST_STUDENT_ID, 'Parent wardStudentId persisted in MongoDB');
    assert(dbParent.wardStudentIds.includes(TEST_STUDENT_ID), 'Parent wardStudentIds array updated in MongoDB');

    // ── STEP 4: Live Face Biometric Enrollment ──
    console.log('\n[STEP 4] Live Face Biometric Enrollment via Node -> Python DL Service');
    const enrollRes = await fetch(`${API_BASE}/biometrics/enroll`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        studentId: TEST_STUDENT_ID,
        image: faces.p1
      })
    });
    const enrollData = await enrollRes.json();
    assert(enrollRes.status === 200, 'Face biometric enrolled successfully (HTTP 200)');
    assert(enrollData.data?.biometricStatus === 'Enrolled', 'API response reports status: Enrolled');

    // Direct MongoDB verification of encrypted biometric template
    const dbBio = await BiometricRecord.findOne({ studentId: TEST_STUDENT_ID })
      .select('+embedding +embeddingIv +embeddingTag');
    assert(dbBio !== null, 'BiometricRecord created in MongoDB');
    assert(typeof dbBio.embedding === 'string' && dbBio.embedding.length > 50, 'Embedding is AES-256-GCM base64 ciphertext in MongoDB');
    assert(typeof dbBio.embeddingIv === 'string' && dbBio.embeddingIv.length === 16, 'AES-256-GCM 96-bit IV stored in MongoDB');
    assert(typeof dbBio.embeddingTag === 'string' && dbBio.embeddingTag.length === 24, 'AES-256-GCM 128-bit authentication tag stored in MongoDB');
    assert(dbBio.embeddingDimension === 512, 'Embedding dimension recorded as 512');
    assert(dbBio.image === undefined, 'Raw face image is NEVER stored in MongoDB');

    // Verify student biometricStatus updated in MongoDB
    const updatedStudent = await Student.findOne({ id: TEST_STUDENT_ID });
    assert(updatedStudent.biometricStatus === 'Enrolled', 'Student biometricStatus in MongoDB updated to Enrolled');

    // ── STEP 5: Real Live Face Recognition & Impostor Rejection ──
    console.log('\n[STEP 5] Real Deep Learning Face Recognition');
    // Case A: Genuine Candidate (same face p1)
    const recPositiveRes = await fetch(`${API_BASE}/biometrics/recognize`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        image: faces.p1,
        busId: 'BUS-01'
      })
    });
    const recPositiveData = await recPositiveRes.json();
    assert(recPositiveRes.status === 200, 'Positive recognition returned HTTP 200');
    assert(recPositiveData.data?.matched === true, 'Positive recognition matched: true');
    assert(recPositiveData.data?.student?.id === TEST_STUDENT_ID, `Matched correct student: ${TEST_STUDENT_ID}`);
    assert(recPositiveData.data?.similarity >= 0.95, `High cosine similarity score (got ${(recPositiveData.data?.similarity * 100).toFixed(1)}%)`);

    // Case B: Impostor Candidate (different face p2)
    const recImpostorRes = await fetch(`${API_BASE}/biometrics/recognize`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        image: faces.p2,
        busId: 'BUS-01'
      })
    });
    const recImpostorData = await recImpostorRes.json();
    assert(recImpostorRes.status === 200, 'Impostor query handled without error (HTTP 200)');
    assert(recImpostorData.data?.matched === false, 'Impostor correctly rejected: matched === false');
    assert(recImpostorData.data?.student === null, 'No student identity attributed to impostor');
    assert(recImpostorData.data?.similarity < 0.40, `Impostor similarity strictly below 0.40 threshold (got ${recImpostorData.data?.similarity})`);

    // ── STEP 6: Real Boarding Record Persistence ──
    console.log('\n[STEP 6] Boarding Record Persistence in MongoDB');
    const boardRes = await fetch(`${API_BASE}/boarding`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        studentId: TEST_STUDENT_ID,
        busId: 'BUS-01',
        stopName: 'Vimantal Gate',
        method: 'ArcFace Recognition AI',
        confidence: '99.5%'
      })
    });
    const boardData = await boardRes.json();
    assert(boardRes.status === 201, 'Boarding record created via API (HTTP 201)');

    // Verify in MongoDB
    const today = new Date().toISOString().slice(0, 10);
    const dbRecord = await BoardingRecord.findOne({ studentId: TEST_STUDENT_ID, date: today, eventType: 'Boarding' });
    assert(dbRecord !== null, 'Boarding record verified in MongoDB');
    assert(dbRecord.studentName === 'Pranav Deshmukh (Audit Test)', 'Boarding record studentName verified');
    assert(dbRecord.busId === 'BUS-01', 'Boarding record busId verified');

    // Verify student currentTripStatus updated to Boarded in MongoDB
    const boardedStudent = await Student.findOne({ id: TEST_STUDENT_ID });
    assert(boardedStudent.currentTripStatus === 'Boarded', 'Student currentTripStatus in MongoDB updated to Boarded');

    // Verify duplicate boarding prevention
    const dupRes = await fetch(`${API_BASE}/boarding`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        studentId: TEST_STUDENT_ID,
        busId: 'BUS-01',
        stopName: 'Vimantal Gate'
      })
    });
    assert(dupRes.status === 409, 'Duplicate boarding on same active trip rejected (HTTP 409 Conflict)');

    // ── STEP 7: Parent Login & Authenticated Dashboard Retrieval ──
    console.log('\n[STEP 7] Authenticated Parent Portal & Data Isolation');
    const parentLoginRes = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: TEST_PARENT_EMAIL, password: 'password123' })
    });
    const parentLoginData = await parentLoginRes.json();
    assert(parentLoginRes.status === 200, 'Parent logged in with own credentials (HTTP 200)');
    const parentToken = parentLoginData.data?.token;

    const parentHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${parentToken}`
    };

    // Parent fetches own dashboard
    const parentDashRes = await fetch(`${API_BASE}/parent/dashboard`, { headers: parentHeaders });
    const parentDashData = await parentDashRes.json();
    assert(parentDashRes.status === 200, 'Parent dashboard retrieved (HTTP 200)');
    assert(parentDashData.data?.wardStudent?.id === TEST_STUDENT_ID, `Parent dashboard displays linked student ${TEST_STUDENT_ID}`);
    assert(parentDashData.data?.wardStudent?.biometricStatus === 'Enrolled', 'Parent sees student biometricStatus: Enrolled');
    assert(parentDashData.data?.wardRecords?.length >= 1, 'Parent sees actual boarding record in travel history');

    // Register an unrelated parent to test cross-parent data isolation
    const regParentBRes = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Impostor Parent',
        email: TEST_IMPOSTOR_PARENT,
        username: 'impostor_parent_audit',
        password: 'password123',
        role: 'parent',
        roleLabel: 'Parent / Guardian'
      })
    });
    const regParentBData = await regParentBRes.json();
    const parentBToken = regParentBData.data?.token;
    const parentBHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${parentBToken}`
    };

    // Unrelated parent attempting to access Student A's records
    const crossAccessRes = await fetch(`${API_BASE}/parents/students/${TEST_STUDENT_ID}`, { headers: parentBHeaders });
    assert(crossAccessRes.status === 403, 'Unrelated parent accessing Student A blocked (HTTP 403 Forbidden)');

    const crossRecordsRes = await fetch(`${API_BASE}/parents/me/records?studentId=${TEST_STUDENT_ID}`, { headers: parentBHeaders });
    assert(crossRecordsRes.status === 403 || crossRecordsRes.status === 404, 'Unrelated parent accessing Student A travel records blocked (HTTP 403/404)');

  } finally {
    // ── TEARDOWN: Clean up test artifacts ──
    console.log('\n[TEARDOWN] Cleaning up test records from MongoDB');
    await Student.deleteMany({ id: TEST_STUDENT_ID });
    await User.deleteMany({ email: { $in: [TEST_PARENT_EMAIL, TEST_IMPOSTOR_PARENT] } });
    await BiometricRecord.deleteMany({ studentId: TEST_STUDENT_ID });
    await BoardingRecord.deleteMany({ studentId: TEST_STUDENT_ID });
    await mongoose.disconnect();
    console.log('[DB] MongoDB disconnected & test cleanup complete.');
  }

  console.log('\n========================================================================');
  console.log(`AUDIT RESULTS: ${passed} PASSED / ${failed} FAILED`);
  console.log('========================================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('[Audit Error]', err);
  process.exit(1);
});

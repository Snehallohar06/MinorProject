import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

const BASE_URL = `http://localhost:${process.env.PORT || 5001}/api`;
const MONGO_URI = process.env.MONGO_URI;

const results = [];

function recordResult(num, name, passed, details = '') {
  results.push({ num, name, passed, details });
  const icon = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${icon} | Test ${num}: ${name}${details ? ` - ${details}` : ''}`);
}

async function runPasswordSuite() {
  console.log('\n======================================================');
  console.log('   VisionTrack Password Management 14-Test Suite      ');
  console.log('   (Running Against MongoDB Atlas Database)           ');
  console.log('======================================================\n');

  try {
    // 0. Acquire Admin Token
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@mitvpu.ac.in', password: 'password123' })
    });
    const adminLoginData = await adminLoginRes.json();
    const adminToken = adminLoginData?.data?.token;
    if (!adminToken) {
      throw new Error(`Could not login as admin: ${JSON.stringify(adminLoginData)}`);
    }

    const testStudentId = 'MITVPU-2026-CSE-777';
    const testStudentEmail = 'aryan.cse777@student.mitvpu.ac.in';

    // Cleanup previous test run for this student if any
    try {
      await fetch(`${BASE_URL}/students/${testStudentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
    } catch {}

    // Connect to DB directly for later direct checks
    const dbConn = await mongoose.createConnection(MONGO_URI).asPromise();
    const usersCol = dbConn.collection('users');
    const resetCol = dbConn.collection('passwordresetrequests');
    await usersCol.deleteOne({ studentId: testStudentId });

    // -------------------------------------------------------------------------
    // Test 1: Admin registers new student (MITVPU-2026-CSE-777) -> HTTP 201
    // -------------------------------------------------------------------------
    const createStdRes = await fetch(`${BASE_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        id: testStudentId,
        name: 'Devin CSE Student',
        email: testStudentEmail,
        course: 'B.Tech Computer Science and Engineering (CSE)',
        department: 'School of Computing',
        academicYear: '1st Year',
        semester: 'Semester 1',
        phone: '+91 98111 22334',
        assignedBus: 'BUS-01',
        assignedRoute: 'Route 01',
        pickupStop: 'Vimantal Gate'
      })
    });
    const createStdData = await createStdRes.json();
    recordResult(
      1,
      'Admin registers new student (MITVPU-2026-CSE-777)',
      createStdRes.status === 201 && createStdData.success === true,
      `Status: ${createStdRes.status}`
    );

    // -------------------------------------------------------------------------
    // Test 2: New student logs in with pass123 via ID & email (200);
    //         password123 rejected (401); editing student details preserves password (200)
    // -------------------------------------------------------------------------
    const loginViaIdRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: testStudentId, password: 'pass123' })
    });
    const loginViaIdData = await loginViaIdRes.json();

    const loginViaEmailRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: testStudentEmail, password: 'pass123' })
    });
    const loginViaEmailData = await loginViaEmailRes.json();

    const loginWrongPassRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: testStudentId, password: 'password123' })
    });

    const editStudentRes = await fetch(`${BASE_URL}/students/${testStudentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        seatNumber: 'Seat 10Z',
        phone: '+91 99999 00000',
        password: 'malicious_overwrite_attempt'
      })
    });
    const editStudentData = await editStudentRes.json();

    const test2Passed =
      loginViaIdRes.status === 200 &&
      loginViaEmailRes.status === 200 &&
      loginWrongPassRes.status === 401 &&
      editStudentRes.status === 200;

    recordResult(
      2,
      'New student login (pass123) by ID/Email, reject password123, edit preserves pass',
      test2Passed,
      `ID login: ${loginViaIdRes.status}, Email login: ${loginViaEmailRes.status}, wrong pass: ${loginWrongPassRes.status}, edit: ${editStudentRes.status}`
    );

    // -------------------------------------------------------------------------
    // Test 3: Student changes password with correct current password -> HTTP 200
    // -------------------------------------------------------------------------
    const studentToken1 = loginViaIdData?.data?.token;
    const changePassRes = await fetch(`${BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken1}`
      },
      body: JSON.stringify({
        identifier: testStudentId,
        currentPassword: 'pass123',
        newPassword: 'MyNewSecretPassword777!',
        confirmPassword: 'MyNewSecretPassword777!'
      })
    });
    const changePassData = await changePassRes.json();
    recordResult(
      3,
      'Student changes password with correct current password',
      changePassRes.status === 200 && changePassData.success === true,
      `Status: ${changePassRes.status}`
    );

    // -------------------------------------------------------------------------
    // Test 4: Login with old password (pass123) fails immediately -> HTTP 401
    // -------------------------------------------------------------------------
    const oldPassLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: testStudentId, password: 'pass123' })
    });
    recordResult(
      4,
      'Login with old password (pass123) fails immediately',
      oldPassLoginRes.status === 401,
      `Status: ${oldPassLoginRes.status}`
    );

    // -------------------------------------------------------------------------
    // Test 5: Login with new password succeeds -> HTTP 200
    // -------------------------------------------------------------------------
    const newPassLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: testStudentId, password: 'MyNewSecretPassword777!' })
    });
    const newPassLoginData = await newPassLoginRes.json();
    const studentToken2 = newPassLoginData?.data?.token;
    recordResult(
      5,
      'Login with new password succeeds',
      newPassLoginRes.status === 200 && !!studentToken2,
      `Status: ${newPassLoginRes.status}`
    );

    // -------------------------------------------------------------------------
    // Test 6: Logout (200) and re-login with new password (200) succeeds
    // -------------------------------------------------------------------------
    const logoutRes = await fetch(`${BASE_URL}/auth/logout`, { method: 'POST' });
    const reloginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: testStudentEmail, password: 'MyNewSecretPassword777!' })
    });
    recordResult(
      6,
      'Logout (200) and re-login with new password (200)',
      logoutRes.status === 200 && reloginRes.status === 200,
      `Logout: ${logoutRes.status}, Relogin: ${reloginRes.status}`
    );

    // -------------------------------------------------------------------------
    // Test 7: Persistence verification across server connection/restart
    // -------------------------------------------------------------------------
    // Check credentials against MongoDB Atlas directly to confirm persistence
    const atlasUser = await usersCol.findOne({ studentId: testStudentId });
    const isNewMatch = atlasUser ? await bcrypt.compare('MyNewSecretPassword777!', atlasUser.password) : false;
    const isOldMatch = atlasUser ? await bcrypt.compare('pass123', atlasUser.password) : false;
    recordResult(
      7,
      'MongoDB Atlas persistence: new password persists, old rejected',
      isNewMatch === true && isOldMatch === false,
      `Atlas hash verified: new=${isNewMatch}, old=${isOldMatch}`
    );

    // -------------------------------------------------------------------------
    // Test 8: Parent (ananya.kulkarni@example.com) changes password (200), new works (200), old fails (401)
    // -------------------------------------------------------------------------
    // Parent login
    const parentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'ananya.kulkarni@example.com', password: 'password123' })
    });
    const parentToken = (await parentLoginRes.json())?.data?.token;

    const parentChangeRes = await fetch(`${BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${parentToken}`
      },
      body: JSON.stringify({
        identifier: 'ananya.kulkarni@example.com',
        currentPassword: 'password123',
        newPassword: 'ParentPassword2026!',
        confirmPassword: 'ParentPassword2026!'
      })
    });

    const parentNewLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'ananya.kulkarni@example.com', password: 'ParentPassword2026!' })
    });

    const parentOldLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'ananya.kulkarni@example.com', password: 'password123' })
    });

    // Reset parent back to default password123 for other suites
    await fetch(`${BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${(await parentNewLogin.json())?.data?.token}`
      },
      body: JSON.stringify({
        identifier: 'ananya.kulkarni@example.com',
        currentPassword: 'ParentPassword2026!',
        newPassword: 'password123',
        confirmPassword: 'password123'
      })
    });

    recordResult(
      8,
      'Parent changes password (200), new works (200), old fails (401)',
      parentChangeRes.status === 200 && parentNewLogin.status === 200 && parentOldLogin.status === 401,
      `Change: ${parentChangeRes.status}, New login: ${parentNewLogin.status}, Old login: ${parentOldLogin.status}`
    );

    // -------------------------------------------------------------------------
    // Test 9: Transport Staff (transport@mitvpu.ac.in) changes password (200), new works (200), old fails (401)
    // -------------------------------------------------------------------------
    const staffLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'transport@mitvpu.ac.in', password: 'password123' })
    });
    const staffToken = (await staffLoginRes.json())?.data?.token;

    const staffChangeRes = await fetch(`${BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${staffToken}`
      },
      body: JSON.stringify({
        identifier: 'transport@mitvpu.ac.in',
        currentPassword: 'password123',
        newPassword: 'StaffPassword2026!',
        confirmPassword: 'StaffPassword2026!'
      })
    });

    const staffNewLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'transport@mitvpu.ac.in', password: 'StaffPassword2026!' })
    });

    const staffOldLogin = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'transport@mitvpu.ac.in', password: 'password123' })
    });

    // Reset staff back to password123
    await fetch(`${BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${(await staffNewLogin.json())?.data?.token}`
      },
      body: JSON.stringify({
        identifier: 'transport@mitvpu.ac.in',
        currentPassword: 'StaffPassword2026!',
        newPassword: 'password123',
        confirmPassword: 'password123'
      })
    });

    recordResult(
      9,
      'Transport Staff changes password (200), new works (200), old fails (401)',
      staffChangeRes.status === 200 && staffNewLogin.status === 200 && staffOldLogin.status === 401,
      `Change: ${staffChangeRes.status}, New login: ${staffNewLogin.status}, Old login: ${staffOldLogin.status}`
    );

    // -------------------------------------------------------------------------
    // Test 10: Incorrect current password rejected -> HTTP 401
    // -------------------------------------------------------------------------
    const wrongCurrentRes = await fetch(`${BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: testStudentId,
        currentPassword: 'completelyWrongPassword!',
        newPassword: 'SomeOtherPassword123',
        confirmPassword: 'SomeOtherPassword123'
      })
    });
    recordResult(
      10,
      'Incorrect current password rejected -> HTTP 401',
      wrongCurrentRes.status === 401,
      `Status: ${wrongCurrentRes.status}`
    );

    // -------------------------------------------------------------------------
    // Test 11: Mismatched new/confirm password rejected -> HTTP 400
    // -------------------------------------------------------------------------
    const mismatchRes = await fetch(`${BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: testStudentId,
        currentPassword: 'MyNewSecretPassword777!',
        newPassword: 'PasswordOne123',
        confirmPassword: 'PasswordTwo456'
      })
    });
    recordResult(
      11,
      'Mismatched new/confirm password rejected -> HTTP 400',
      mismatchRes.status === 400,
      `Status: ${mismatchRes.status}`
    );

    // -------------------------------------------------------------------------
    // Test 12: Admin-assisted recovery:
    //          forgot request (201), non-admin reset blocked (403), admin reset (200),
    //          new password login (200), previous password fails (401)
    // -------------------------------------------------------------------------
    // Submit forgot password assistance request
    const forgotRes = await fetch(`${BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: testStudentId,
        reason: 'Lost access, university ID verified at office'
      })
    });
    const forgotData = await forgotRes.json();
    const requestId = forgotData?.data?.request?._id;

    // Non-admin attempts admin reset -> 401 or 403
    const nonAdminResetRes = await fetch(`${BASE_URL}/auth/admin-reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
        // No admin token
      },
      body: JSON.stringify({
        requestId,
        newPassword: 'AdminAssistedNewPass2026!',
        confirmPassword: 'AdminAssistedNewPass2026!'
      })
    });

    // Admin performs admin reset
    const adminResetRes = await fetch(`${BASE_URL}/auth/admin-reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        requestId,
        newPassword: 'AdminAssistedNewPass2026!',
        confirmPassword: 'AdminAssistedNewPass2026!',
        adminNote: 'Verified ID card in person'
      })
    });

    // Student logs in with the admin reset password
    const loginAfterAdminReset = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: testStudentId, password: 'AdminAssistedNewPass2026!' })
    });

    // Previous password fails
    const loginPreviousAfterReset = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: testStudentId, password: 'MyNewSecretPassword777!' })
    });

    const test12Passed =
      forgotRes.status === 201 &&
      (nonAdminResetRes.status === 401 || nonAdminResetRes.status === 403) &&
      adminResetRes.status === 200 &&
      loginAfterAdminReset.status === 200 &&
      loginPreviousAfterReset.status === 401;

    recordResult(
      12,
      'Admin-assisted recovery: forgot (201), unauthorized blocked, admin reset (200), login works',
      test12Passed,
      `Forgot: ${forgotRes.status}, Unauthorized: ${nonAdminResetRes.status}, AdminReset: ${adminResetRes.status}, Login: ${loginAfterAdminReset.status}`
    );

    // -------------------------------------------------------------------------
    // Test 13: Direct MongoDB check: bcrypt hash ($2a$10$...) verified with bcrypt.compare(), reset request status completed
    // -------------------------------------------------------------------------
    const finalUserDoc = await usersCol.findOne({ studentId: testStudentId });
    const isBcryptFormat = finalUserDoc?.password && finalUserDoc.password.startsWith('$2a$10$');
    const directBcryptMatch = finalUserDoc ? await bcrypt.compare('AdminAssistedNewPass2026!', finalUserDoc.password) : false;

    const finalReqDoc = await resetCol.findOne({ user: finalUserDoc._id });
    const reqCompleted = finalReqDoc?.status === 'completed';

    const test13Passed = isBcryptFormat && directBcryptMatch && reqCompleted;
    recordResult(
      13,
      'Direct MongoDB check: valid bcrypt hash ($2a$10$), match verified, request completed',
      test13Passed,
      `isBcrypt: ${isBcryptFormat}, bcryptMatch: ${directBcryptMatch}, requestCompleted: ${reqCompleted}`
    );

    // -------------------------------------------------------------------------
    // Test 14: Existing VisionTrack APIs (/health or welcome, /auth/me, /buses, dashboard) -> HTTP 200
    // -------------------------------------------------------------------------
    const welcomeRes = await fetch(`http://localhost:${process.env.PORT || 5001}/`);
    const authMeRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const busesRes = await fetch(`${BASE_URL}/buses`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const adminDashRes = await fetch(`${BASE_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });

    const test14Passed =
      welcomeRes.status === 200 &&
      authMeRes.status === 200 &&
      busesRes.status === 200 &&
      adminDashRes.status === 200;

    recordResult(
      14,
      'Existing VisionTrack core endpoints (welcome, /auth/me, /buses, dashboard) -> HTTP 200',
      test14Passed,
      `Welcome: ${welcomeRes.status}, /auth/me: ${authMeRes.status}, /buses: ${busesRes.status}, Dashboard: ${adminDashRes.status}`
    );

    await dbConn.close();

    console.log('\n======================================================');
    const passedCount = results.filter(r => r.passed).length;
    console.log(`Password Management Results: ${passedCount} / ${results.length} Tests Passed`);
    console.log('======================================================\n');

    process.exit(passedCount === results.length ? 0 : 1);
  } catch (err) {
    console.error('Password Suite Fatal Error:', err);
    process.exit(1);
  }
}

runPasswordSuite();

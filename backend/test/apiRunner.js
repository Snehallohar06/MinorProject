import http from 'http';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = `http://localhost:${process.env.PORT || 5000}/api`;

let adminToken = '';
let staffToken = '';
let parentToken = '';
let studentToken = '';
let testUserId = '';
let testStudentId = 'MITVPU-TEST-001';
let testCourseId = 'test-course';
let testDeptName = 'School of Robotics';
let testNotificationId = '1';

const testResults = [];

function recordResult(testName, passed, details = '') {
  testResults.push({ name: testName, passed, details });
  const icon = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${icon} | ${testName}${details ? ` - ${details}` : ''}`);
}

async function runTests() {
  console.log('\n======================================================');
  console.log('       VisionTrack 26 Backend APIs Test Suite         ');
  console.log('======================================================\n');

  // Wait a moment for server to initialize
  await new Promise(r => setTimeout(r, 2000));

  try {
    // ----------------------------------------------------
    // 1. POST /api/auth/register
    // ----------------------------------------------------
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Candidate',
        email: `testcandidate_${Date.now()}@mitvpu.ac.in`,
        username: `testcand_${Date.now()}`,
        password: 'password123',
        role: 'student'
      })
    });
    const regData = await regRes.json();
    testUserId = regData?.data?.user?._id || '';
    recordResult(
      '1. POST /api/auth/register',
      regRes.status === 201 && regData.success === true,
      `Status: ${regRes.status}, User ID: ${testUserId}`
    );

    // ----------------------------------------------------
    // 2. POST /api/auth/login (Admin, Staff, Parent, Student)
    // ----------------------------------------------------
    const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'admin@mitvpu.ac.in',
        password: 'password123'
      })
    });
    const adminLoginData = await adminLoginRes.json();
    adminToken = adminLoginData?.data?.token || '';

    const staffLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'transport@mitvpu.ac.in',
        password: 'password123'
      })
    });
    staffToken = (await staffLoginRes.json())?.data?.token || '';

    const parentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'ananya.kulkarni@example.com',
        password: 'password123'
      })
    });
    parentToken = (await parentLoginRes.json())?.data?.token || '';

    const studentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: 'aryan.k@student.mitvpu.ac.in',
        password: 'password123'
      })
    });
    studentToken = (await studentLoginRes.json())?.data?.token || '';

    recordResult(
      '2. POST /api/auth/login',
      adminLoginRes.status === 200 && !!adminToken,
      `Admin logged in, token acquired`
    );

    // ----------------------------------------------------
    // 3. POST /api/auth/logout
    // ----------------------------------------------------
    const logoutRes = await fetch(`${BASE_URL}/auth/logout`, {
      method: 'POST'
    });
    const logoutData = await logoutRes.json();
    recordResult(
      '3. POST /api/auth/logout',
      logoutRes.status === 200 && logoutData.success === true,
      `Status: ${logoutRes.status}`
    );

    // ----------------------------------------------------
    // 4. GET /api/auth/me
    // ----------------------------------------------------
    const meRes = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const meData = await meRes.json();
    recordResult(
      '4. GET /api/auth/me',
      meRes.status === 200 && meData.data?.user?.email === 'admin@mitvpu.ac.in',
      `Logged in as: ${meData.data?.user?.name}`
    );

    // ----------------------------------------------------
    // 5. GET /api/users
    // ----------------------------------------------------
    const usersRes = await fetch(`${BASE_URL}/users`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const usersData = await usersRes.json();
    recordResult(
      '5. GET /api/users',
      usersRes.status === 200 && Array.isArray(usersData.data?.users),
      `Found ${usersData.data?.users?.length || 0} users`
    );

    // ----------------------------------------------------
    // 6. GET /api/users/:id
    // ----------------------------------------------------
    const targetUserId = testUserId || usersData.data?.users[0]?._id;
    const userRes = await fetch(`${BASE_URL}/users/${targetUserId}`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const userData = await userRes.json();
    recordResult(
      '6. GET /api/users/:id',
      userRes.status === 200 && userData.data?.user?._id === targetUserId,
      `Retrieved user: ${userData.data?.user?.name}`
    );

    // ----------------------------------------------------
    // 7. PUT /api/users/:id
    // ----------------------------------------------------
    const updateTargetId = testUserId || targetUserId;
    const updateRes = await fetch(`${BASE_URL}/users/${updateTargetId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        phone: '+91 99999 88888',
        roleTitle: 'Updated Academic Role'
      })
    });
    const updateData = await updateRes.json();
    recordResult(
      '7. PUT /api/users/:id',
      updateRes.status === 200 && updateData.data?.user?.phone === '+91 99999 88888',
      `User profile updated`
    );

    // ----------------------------------------------------
    // 8. POST /api/students
    // ----------------------------------------------------
    const createStdRes = await fetch(`${BASE_URL}/students`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        id: testStudentId,
        name: 'Test Student One',
        course: 'B.Tech Computer Science and Engineering (CSE)',
        department: 'School of Computing',
        specialization: 'Cloud & Distributed Systems',
        academicYear: '1st Year',
        semester: 'Semester 1',
        phone: '+91 98765 43210',
        assignedBus: 'BUS-01',
        assignedRoute: 'Route 01',
        pickupStop: 'Vimantal Gate',
        scheduledTime: '07:15 AM'
      })
    });
    const createStdData = await createStdRes.json();
    recordResult(
      '8. POST /api/students',
      createStdRes.status === 201 && createStdData.data?.student?.id === testStudentId,
      `Created student: ${createStdData.data?.student?.id}`
    );

    // ----------------------------------------------------
    // 9. GET /api/students
    // ----------------------------------------------------
    const stdsRes = await fetch(`${BASE_URL}/students`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const stdsData = await stdsRes.json();
    recordResult(
      '9. GET /api/students',
      stdsRes.status === 200 && Array.isArray(stdsData.data?.students),
      `Found ${stdsData.data?.students?.length || 0} students`
    );

    // ----------------------------------------------------
    // 10. GET /api/students/:id
    // ----------------------------------------------------
    const singleStdRes = await fetch(`${BASE_URL}/students/${testStudentId}`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const singleStdData = await singleStdRes.json();
    recordResult(
      '10. GET /api/students/:id',
      singleStdRes.status === 200 && singleStdData.data?.student?.id === testStudentId,
      `Student retrieved: ${singleStdData.data?.student?.name}`
    );

    // ----------------------------------------------------
    // 11. PUT /api/students/:id
    // ----------------------------------------------------
    const putStdRes = await fetch(`${BASE_URL}/students/${testStudentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        seatNumber: 'Seat 99X',
        biometricStatus: 'Enrolled'
      })
    });
    const putStdData = await putStdRes.json();
    recordResult(
      '11. PUT /api/students/:id',
      putStdRes.status === 200 && putStdData.data?.student?.seatNumber === 'Seat 99X',
      `Student updated seat: ${putStdData.data?.student?.seatNumber}`
    );

    // ----------------------------------------------------
    // 12. DELETE /api/students/:id
    // ----------------------------------------------------
    const delStdRes = await fetch(`${BASE_URL}/students/${testStudentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const delStdData = await delStdRes.json();
    recordResult(
      '12. DELETE /api/students/:id',
      delStdRes.status === 200 && delStdData.success === true,
      `Deleted student: ${testStudentId}`
    );

    // ----------------------------------------------------
    // 13. PATCH /api/students/:id/status
    // ----------------------------------------------------
    const patchStatusRes = await fetch(`${BASE_URL}/students/MITVPU-2024-CSE-042/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({ status: 'Active' })
    });
    const patchStatusData = await patchStatusRes.json();
    recordResult(
      '13. PATCH /api/students/:id/status',
      patchStatusRes.status === 200 && patchStatusData.data?.student?.status === 'Active',
      `Status toggled to: ${patchStatusData.data?.student?.status}`
    );

    // ----------------------------------------------------
    // 14. POST /api/courses
    // ----------------------------------------------------
    const createCourseRes = await fetch(`${BASE_URL}/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        id: testCourseId,
        name: 'M.Tech Artificial Intelligence (AI)',
        level: 'PG',
        department: 'School of Computing',
        durationYears: 2
      })
    });
    const createCourseData = await createCourseRes.json();
    recordResult(
      '14. POST /api/courses',
      createCourseRes.status === 201 && createCourseData.data?.course?.id === testCourseId,
      `Course created: ${createCourseData.data?.course?.id}`
    );

    // ----------------------------------------------------
    // 15. GET /api/courses
    // ----------------------------------------------------
    const coursesRes = await fetch(`${BASE_URL}/courses`);
    const coursesData = await coursesRes.json();
    recordResult(
      '15. GET /api/courses',
      coursesRes.status === 200 && Array.isArray(coursesData.data?.courses),
      `Found ${coursesData.data?.courses?.length || 0} courses`
    );

    // ----------------------------------------------------
    // 16. DELETE /api/courses/:id
    // ----------------------------------------------------
    const delCourseRes = await fetch(`${BASE_URL}/courses/${testCourseId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const delCourseData = await delCourseRes.json();
    recordResult(
      '16. DELETE /api/courses/:id',
      delCourseRes.status === 200 && delCourseData.success === true,
      `Course deleted: ${testCourseId}`
    );

    // ----------------------------------------------------
    // 17. POST /api/departments
    // ----------------------------------------------------
    const createDeptRes = await fetch(`${BASE_URL}/departments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`
      },
      body: JSON.stringify({
        name: `${testDeptName} ${Date.now().toString().slice(-4)}`,
        code: 'SOR',
        description: 'Robotics and Automated Control Engineering'
      })
    });
    const createDeptData = await createDeptRes.json();
    recordResult(
      '17. POST /api/departments',
      createDeptRes.status === 201 && createDeptData.success === true,
      `Department created: ${createDeptData.data?.department?.name}`
    );

    // ----------------------------------------------------
    // 18. GET /api/departments
    // ----------------------------------------------------
    const deptsRes = await fetch(`${BASE_URL}/departments`);
    const deptsData = await deptsRes.json();
    recordResult(
      '18. GET /api/departments',
      deptsRes.status === 200 && Array.isArray(deptsData.data?.departments),
      `Found ${deptsData.data?.departments?.length || 0} departments`
    );

    // ----------------------------------------------------
    // 19. GET /api/student/dashboard
    // ----------------------------------------------------
    const stdDashRes = await fetch(`${BASE_URL}/student/dashboard`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const stdDashData = await stdDashRes.json();
    recordResult(
      '19. GET /api/student/dashboard',
      stdDashRes.status === 200 && !!stdDashData.data?.digitalPass && !!stdDashData.data?.student,
      `Student pass: ${stdDashData.data?.digitalPass?.passId}`
    );

    // ----------------------------------------------------
    // 20. GET /api/parent/dashboard
    // ----------------------------------------------------
    const parentDashRes = await fetch(`${BASE_URL}/parent/dashboard`, {
      headers: { Authorization: `Bearer ${parentToken}` }
    });
    const parentDashData = await parentDashRes.json();
    recordResult(
      '20. GET /api/parent/dashboard',
      parentDashRes.status === 200 && !!parentDashData.data?.wardStudent,
      `Ward: ${parentDashData.data?.wardStudent?.name}`
    );

    // ----------------------------------------------------
    // 21. GET /api/admin/dashboard
    // ----------------------------------------------------
    const adminDashRes = await fetch(`${BASE_URL}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const adminDashData = await adminDashRes.json();
    recordResult(
      '21. GET /api/admin/dashboard',
      adminDashRes.status === 200 && !!adminDashData.data?.stats,
      `Total Students: ${adminDashData.data?.stats?.totalStudents}`
    );

    // ----------------------------------------------------
    // 22. GET /api/notifications
    // ----------------------------------------------------
    const notifsRes = await fetch(`${BASE_URL}/notifications`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const notifsData = await notifsRes.json();
    testNotificationId = notifsData.data?.notifications[0]?.id || '1';
    recordResult(
      '22. GET /api/notifications',
      notifsRes.status === 200 && Array.isArray(notifsData.data?.notifications),
      `Found ${notifsData.data?.notifications?.length || 0} notifications`
    );

    // ----------------------------------------------------
    // 23. PATCH /api/notifications/:id/read
    // ----------------------------------------------------
    const readNotifRes = await fetch(`${BASE_URL}/notifications/${testNotificationId}/read`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const readNotifData = await readNotifRes.json();
    recordResult(
      '23. PATCH /api/notifications/:id/read',
      readNotifRes.status === 200 && readNotifData.data?.notification?.read === true,
      `Notification ${testNotificationId} marked as read`
    );

    // ----------------------------------------------------
    // 24. PATCH /api/notifications/read-all
    // ----------------------------------------------------
    const readAllNotifsRes = await fetch(`${BASE_URL}/notifications/read-all`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    const readAllNotifsData = await readAllNotifsRes.json();
    recordResult(
      '24. PATCH /api/notifications/read-all',
      readAllNotifsRes.status === 200 && readAllNotifsData.success === true,
      `Marked all as read: modified ${readAllNotifsData.data?.modifiedCount || 0}`
    );

    // ----------------------------------------------------
    // 25. GET /api/students/me/travel-history
    // ----------------------------------------------------
    const myTravelRes = await fetch(`${BASE_URL}/students/me/travel-history`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const myTravelData = await myTravelRes.json();
    recordResult(
      '25. GET /api/students/me/travel-history',
      myTravelRes.status === 200 && Array.isArray(myTravelData.data?.travelHistory),
      `Found ${myTravelData.data?.travelHistory?.length || 0} personal travel records`
    );

    // ----------------------------------------------------
    // 26. GET /api/parents/me/student
    // ----------------------------------------------------
    const myParentStdRes = await fetch(`${BASE_URL}/parents/me/student`, {
      headers: { Authorization: `Bearer ${parentToken}` }
    });
    const myParentStdData = await myParentStdRes.json();
    recordResult(
      '26. GET /api/parents/me/student',
      myParentStdRes.status === 200 && !!myParentStdData.data?.student,
      `Ward: ${myParentStdData.data?.student?.name} (${myParentStdData.data?.student?.id})`
    );

    console.log('\n======================================================');
    const passedCount = testResults.filter(t => t.passed).length;
    console.log(`Results: ${passedCount} / ${testResults.length} Tests Passed`);
    console.log('======================================================\n');

    process.exit(passedCount === testResults.length ? 0 : 1);
  } catch (err) {
    console.error('Test Suite Fatal Error:', err);
    process.exit(1);
  }
}

runTests();

import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth, getRoleDefaultPath } from '../context/AuthContext';
import { AppLayout } from '../components/layout/AppLayout';
import { LoginPage } from '../pages/auth/LoginPage';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { StaffDashboard } from '../pages/staff/StaffDashboard';
import { ParentDashboard } from '../pages/parent/ParentDashboard';
import { StudentDashboard } from '../pages/student/StudentDashboard';
import { StudentManagement } from '../pages/students/StudentManagement';
import { FaceEnrollment } from '../pages/admin/FaceEnrollment';
import { BusManagement } from '../pages/buses/BusManagement';
import { BusManifest } from '../pages/buses/BusManifest';
import { LiveBusTracking } from '../pages/tracking/LiveBusTracking';
import { FaceRecognitionDemo } from '../pages/attendance/FaceRecognitionDemo';
import { BoardingRecords } from '../pages/boarding/BoardingRecords';
import { TravelReports } from '../pages/reports/TravelReports';
import { SystemSettings } from '../pages/settings/SystemSettings';
import { NotFound } from '../pages/NotFound';

// ProtectedRoute: Ensures user is authenticated before accessing layout & pages
export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

// RoleGuard: Restricts route to specific permitted roles
export function RoleGuard({ allowedRoles, children }) {
  const { currentRoleId } = useAuth();

  if (!currentRoleId || !allowedRoles.includes(currentRoleId)) {
    const destination = getRoleDefaultPath(currentRoleId);
    return <Navigate to={destination} replace />;
  }

  return children;
}

// RootRedirect: Directs root / to login if unauthenticated or to user's dashboard if logged in
function RootRedirect() {
  const { isAuthenticated, currentRoleId } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getRoleDefaultPath(currentRoleId)} replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Login Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Root Path Redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Protected Application Routes wrapped in AppLayout */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* Role-Specific Primary Dashboards */}
        <Route
          path="/admin"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <AdminDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/staff"
          element={
            <RoleGuard allowedRoles={['admin', 'staff']}>
              <StaffDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/parent"
          element={
            <RoleGuard allowedRoles={['admin', 'parent']}>
              <ParentDashboard />
            </RoleGuard>
          }
        />
        <Route
          path="/student"
          element={
            <RoleGuard allowedRoles={['admin', 'student']}>
              <StudentDashboard />
            </RoleGuard>
          }
        />

        {/* Academic & Fleet Operations */}
        <Route
          path="/students"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <StudentManagement />
            </RoleGuard>
          }
        />
        <Route
          path="/face-enrollment"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <FaceEnrollment />
            </RoleGuard>
          }
        />
        <Route
          path="/buses"
          element={
            <RoleGuard allowedRoles={['admin', 'staff']}>
              <BusManagement />
            </RoleGuard>
          }
        />
        <Route
          path="/manifest"
          element={
            <RoleGuard allowedRoles={['admin', 'staff']}>
              <BusManifest />
            </RoleGuard>
          }
        />

        {/* Live Transit & Biometrics */}
        <Route
          path="/tracking"
          element={
            <RoleGuard allowedRoles={['admin', 'staff', 'parent', 'student']}>
              <LiveBusTracking />
            </RoleGuard>
          }
        />
        <Route
          path="/attendance"
          element={
            <RoleGuard allowedRoles={['admin', 'staff']}>
              <FaceRecognitionDemo />
            </RoleGuard>
          }
        />
        <Route
          path="/boarding-records"
          element={
            <RoleGuard allowedRoles={['admin', 'staff', 'student']}>
              <BoardingRecords />
            </RoleGuard>
          }
        />

        {/* Intelligence, Reports & Settings */}
        <Route
          path="/reports"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <TravelReports />
            </RoleGuard>
          }
        />
        <Route
          path="/settings"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <SystemSettings />
            </RoleGuard>
          }
        />

        {/* 404 Catch-All within layout */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

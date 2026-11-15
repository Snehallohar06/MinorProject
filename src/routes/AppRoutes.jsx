import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { StaffDashboard } from '../pages/staff/StaffDashboard';
import { ParentDashboard } from '../pages/parent/ParentDashboard';
import { StudentDashboard } from '../pages/student/StudentDashboard';
import { StudentManagement } from '../pages/students/StudentManagement';
import { BusManagement } from '../pages/buses/BusManagement';
import { BusManifest } from '../pages/buses/BusManifest';
import { LiveBusTracking } from '../pages/tracking/LiveBusTracking';
import { FaceRecognitionDemo } from '../pages/attendance/FaceRecognitionDemo';
import { BoardingRecords } from '../pages/boarding/BoardingRecords';
import { TravelReports } from '../pages/reports/TravelReports';
import { SystemSettings } from '../pages/settings/SystemSettings';
import { NotFound } from '../pages/NotFound';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Default route redirects to admin dashboard */}
        <Route path="/" element={<Navigate to="/admin" replace />} />
        
        {/* Role-Specific Dashboards */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/staff" element={<StaffDashboard />} />
        <Route path="/parent" element={<ParentDashboard />} />
        <Route path="/student" element={<StudentDashboard />} />

        {/* Academic & Fleet Management */}
        <Route path="/students" element={<StudentManagement />} />
        <Route path="/buses" element={<BusManagement />} />
        <Route path="/manifest" element={<BusManifest />} />

        {/* Live Transit & Biometrics */}
        <Route path="/tracking" element={<LiveBusTracking />} />
        <Route path="/attendance" element={<FaceRecognitionDemo />} />
        <Route path="/boarding-records" element={<BoardingRecords />} />

        {/* Intelligence & Settings */}
        <Route path="/reports" element={<TravelReports />} />
        <Route path="/settings" element={<SystemSettings />} />

        {/* 404 Catch-All */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

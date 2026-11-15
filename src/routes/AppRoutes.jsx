import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { StaffDashboard } from '../pages/staff/StaffDashboard';
import { ParentDashboard } from '../pages/parent/ParentDashboard';
import { StudentDashboard } from '../pages/student/StudentDashboard';
import { LiveBusTracking } from '../pages/tracking/LiveBusTracking';
import { FaceRecognitionDemo } from '../pages/attendance/FaceRecognitionDemo';
import { BusManifest } from '../pages/buses/BusManifest';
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

        {/* Core System Features */}
        <Route path="/tracking" element={<LiveBusTracking />} />
        <Route path="/attendance" element={<FaceRecognitionDemo />} />
        <Route path="/buses" element={<BusManifest />} />
        <Route path="/reports" element={<TravelReports />} />
        <Route path="/settings" element={<SystemSettings />} />

        {/* 404 Catch-All */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

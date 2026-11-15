export const CURRENT_USER_ROLES = [
  { id: 'admin', label: 'Administrator', name: 'Dr. Robert Vance', email: 'admin@visiontrack.edu', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
  { id: 'staff', label: 'Transport Staff', name: 'Marcus Chen', email: 'marcus.chen@visiontrack.edu', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' },
  { id: 'parent', label: 'Parent / Guardian', name: 'Sarah Jenkins', email: 'sarah.j@gmail.com', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80' },
  { id: 'student', label: 'Student', name: 'Leo Jenkins', email: 'leo.j@student.visiontrack.edu', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80' },
];

export const MOCK_BUSES = [
  {
    id: 'BUS-01',
    routeNumber: 'Route 4A (North Campus)',
    driverName: 'David Miller',
    driverPhone: '+1 (555) 234-5678',
    vehicleNumber: 'KA-05-NB-4512',
    capacity: 40,
    currentOccupancy: 28,
    status: 'In Transit',
    speed: 34, // km/h
    etaNextStop: '6 mins',
    nextStop: 'Oakwood Heights Blvd',
    lat: 12.9716,
    lng: 77.5946,
    fuelLevel: 78,
  },
  {
    id: 'BUS-02',
    routeNumber: 'Route 7B (South Suburbs)',
    driverName: 'Suresh Patel',
    driverPhone: '+1 (555) 876-5432',
    vehicleNumber: 'KA-05-NB-9023',
    capacity: 42,
    currentOccupancy: 36,
    status: 'In Transit',
    speed: 28,
    etaNextStop: '3 mins',
    nextStop: 'Green Valley Arch',
    lat: 12.9352,
    lng: 77.6245,
    fuelLevel: 62,
  },
  {
    id: 'BUS-03',
    routeNumber: 'Route 12 (Downtown Express)',
    driverName: 'James Rodriguez',
    driverPhone: '+1 (555) 345-6789',
    vehicleNumber: 'KA-05-NB-7781',
    capacity: 35,
    currentOccupancy: 0,
    status: 'Parked',
    speed: 0,
    etaNextStop: 'N/A',
    nextStop: 'Campus Bus Terminal Depot',
    lat: 12.9850,
    lng: 77.6050,
    fuelLevel: 95,
  }
];

export const MOCK_STATS = {
  totalStudents: 1248,
  activeBuses: 18,
  onBoardStudents: 412,
  completedTripsToday: 24,
  faceRecognitionAccuracy: '99.4%',
  fingerprintFallbackRate: '2.1%',
  onTimePerformance: '96.8%'
};

export const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Student Boarded Safely',
    description: 'Leo Jenkins verified via Face ID at Bus 01 (North Campus) - 07:42 AM',
    time: '5 mins ago',
    type: 'success',
    read: false,
  },
  {
    id: 2,
    title: 'Bus Approaching Stop',
    description: 'Route 4A is 2 stops away from Oakwood Heights Blvd. ETA: 6 mins.',
    time: '12 mins ago',
    type: 'info',
    read: false,
  },
  {
    id: 3,
    title: 'Biometric Verification',
    description: 'Student Maya Thorne fallback verified using fingerprint scan at 07:35 AM',
    time: '25 mins ago',
    type: 'warning',
    read: true,
  },
  {
    id: 4,
    title: 'Speed Advisory',
    description: 'Bus 02 momentarily exceeded 45 km/h near School Zone. Alert cleared.',
    time: '45 mins ago',
    type: 'warning',
    read: true,
  }
];

export const MOCK_RECENT_LOGS = [
  { id: 'LOG-8891', student: 'Leo Jenkins', studentId: 'VT-2026-081', bus: 'BUS-01', type: 'Boarding', method: 'Face Recognition', confidence: '99.2%', time: '07:42:15 AM', status: 'Success' },
  { id: 'LOG-8890', student: 'Aria Sharma', studentId: 'VT-2026-042', bus: 'BUS-01', type: 'Boarding', method: 'Face Recognition', confidence: '98.7%', time: '07:41:50 AM', status: 'Success' },
  { id: 'LOG-8889', student: 'Ethan Walker', studentId: 'VT-2026-115', bus: 'BUS-02', type: 'Boarding', method: 'Fingerprint (Fallback)', confidence: '99.8%', time: '07:40:02 AM', status: 'Success' },
  { id: 'LOG-8888', student: 'Zoe Martinez', studentId: 'VT-2026-094', bus: 'BUS-01', type: 'Boarding', method: 'Face Recognition', confidence: '99.5%', time: '07:39:18 AM', status: 'Success' },
  { id: 'LOG-8887', student: 'Noah Bennett', studentId: 'VT-2026-063', bus: 'BUS-02', type: 'Boarding', method: 'Face Recognition', confidence: '97.9%', time: '07:38:44 AM', status: 'Success' },
];

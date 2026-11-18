import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Course from '../models/Course.js';
import Department from '../models/Department.js';
import Bus from '../models/Bus.js';
import BoardingRecord from '../models/BoardingRecord.js';
import Notification from '../models/Notification.js';
import { connectDB, disconnectDB } from './db.js';

dotenv.config();

export const SEED_DEPARTMENTS = [
  { name: 'School of Computing', code: 'SOC', description: 'Computer Science, Applications, AI & Data Science' },
  { name: 'School of Business', code: 'SOB', description: 'Management, Business Administration and Finance' },
  { name: 'School of Design', code: 'SOD', description: 'User Experience, Interaction and Product Design' },
  { name: 'School of Pharmacy', code: 'SOP', description: 'Pharmaceutical Sciences and Clinical Practice' }
];

export const SEED_COURSES = [
  { id: 'bca', name: 'BCA', level: 'UG', department: 'School of Computing', durationYears: 3 },
  { id: 'mca', name: 'MCA', level: 'PG', department: 'School of Computing', durationYears: 2 },
  { id: 'btech-cse', name: 'B.Tech Computer Science and Engineering (CSE)', level: 'UG', department: 'School of Computing', durationYears: 4 },
  { id: 'btech-aiml', name: 'B.Tech Artificial Intelligence and Machine Learning (AI & ML)', level: 'UG', department: 'School of Computing', durationYears: 4 },
  { id: 'bba', name: 'BBA', level: 'UG', department: 'School of Business', durationYears: 3 },
  { id: 'mba', name: 'MBA', level: 'PG', department: 'School of Business', durationYears: 2 },
  { id: 'bdes', name: 'Bachelor of Design (B.Des)', level: 'UG', department: 'School of Design', durationYears: 4 },
  { id: 'mdes', name: 'Master of Design (M.Des)', level: 'PG', department: 'School of Design', durationYears: 2 },
  { id: 'bpharm', name: 'Bachelor of Pharmacy (B.Pharm)', level: 'UG', department: 'School of Pharmacy', durationYears: 4 },
  { id: 'dpharm', name: 'Diploma in Pharmacy (D.Pharm)', level: 'Diploma', department: 'School of Pharmacy', durationYears: 2 }
];

export const SEED_BUSES = [
  {
    id: 'BUS-01',
    routeNumber: 'Route 01',
    routeName: 'Route 01 (Vimantal Gate to Campus)',
    vehicleNumber: 'MH-42/AF-4043',
    driverName: 'Sanjay Deshmukh (Demo Driver)',
    driverPhone: '+91 98000 00001 (Sample)',
    attendantName: 'Ramesh Shinde (Demo Attendant)',
    capacity: 50,
    currentOccupancy: 38,
    status: 'In Transit',
    speed: 32,
    etaNextStop: '07:27 AM (Demo)',
    nextStop: 'Saiful Chowk',
    currentStopIndex: 4,
    fuelLevel: 82,
    lat: 17.653,
    lng: 75.918,
    lastGpsUpdate: 'Live Corridor Tracking',
    scheduleNote: 'Sample schedule: 24 Aug 2026 – 12 Sep 2026',
    stops: [
      { id: 'R1-01', name: 'Vimantal Gate', scheduledTime: '07:15 AM', order: 1, coordinates: [17.632, 75.901] },
      { id: 'R1-02', name: 'Majrewadi Chowk', scheduledTime: '07:17 AM', order: 2, coordinates: [17.637, 75.906] },
      { id: 'R1-03', name: 'Hyundai Showroom', scheduledTime: '07:18 AM', order: 3, coordinates: [17.641, 75.91] },
      { id: 'R1-04', name: 'Amber Hotel', scheduledTime: '07:23 AM', order: 4, coordinates: [17.648, 75.914] },
      { id: 'R1-05', name: 'Saiful Chowk', scheduledTime: '07:27 AM', order: 5, coordinates: [17.653, 75.918] },
      { id: 'R1-06', name: 'Inchgiri Math', scheduledTime: '07:29 AM', order: 6, coordinates: [17.658, 75.922] },
      { id: 'R1-07', name: 'RTO Office / Ambedkar Chowk', scheduledTime: '07:35 AM', order: 7, coordinates: [17.665, 75.925] },
      { id: 'R1-08', name: 'MIT-VPU Campus', scheduledTime: '08:10 AM', order: 8, coordinates: [17.682, 75.932] }
    ]
  },
  {
    id: 'BUS-02',
    routeNumber: 'Route 02',
    routeName: 'Route 02 (Antrolikar Nagar to Campus)',
    vehicleNumber: 'MH-14/GD-6993',
    driverName: 'Balaji Gaikwad (Demo Driver)',
    driverPhone: '+91 98000 00002 (Sample)',
    attendantName: 'Sunil Jadhav (Demo Attendant)',
    capacity: 50,
    currentOccupancy: 42,
    status: 'In Transit',
    speed: 26,
    etaNextStop: '07:37 AM (Demo)',
    nextStop: 'Market Yard Front Gate',
    currentStopIndex: 6,
    fuelLevel: 68,
    lat: 17.671,
    lng: 75.925,
    lastGpsUpdate: 'Live Corridor Tracking',
    scheduleNote: 'Sample schedule: 24 Aug 2026 – 12 Sep 2026',
    stops: [
      { id: 'R2-01', name: 'Antrolikar Nagar-Wellness Medical', scheduledTime: '07:00 AM', order: 1, coordinates: [17.635, 75.931] },
      { id: 'R2-02', name: 'Akkalkot MIDC Police Chowki', scheduledTime: '07:10 AM', order: 2, coordinates: [17.641, 75.934] },
      { id: 'R2-03', name: 'Konda Nagar Post Office', scheduledTime: '07:11 AM', order: 3, coordinates: [17.644, 75.935] },
      { id: 'R2-04', name: 'Mahalaxmi Mandir/Gandi Nagar', scheduledTime: '07:14 AM', order: 4, coordinates: [17.649, 75.932] },
      { id: 'R2-05', name: 'Hira-Moti Apartment', scheduledTime: '07:30 AM', order: 5, coordinates: [17.658, 75.929] },
      { id: 'R2-06', name: 'Sambhaji Shinde School-Old Gharkul', scheduledTime: '07:31 AM', order: 6, coordinates: [17.662, 75.927] },
      { id: 'R2-07', name: 'Market Yard Front Gate', scheduledTime: '07:37 AM', order: 7, coordinates: [17.671, 75.925] },
      { id: 'R2-08', name: 'Lokmangal Bank-Shelgi', scheduledTime: '07:43 AM', order: 8, coordinates: [17.676, 75.927] },
      { id: 'R2-09', name: 'Shelgi Bridge', scheduledTime: '07:48 AM', order: 9, coordinates: [17.679, 75.929] },
      { id: 'R2-10', name: 'MIT-VPU Campus', scheduledTime: '08:10 AM', order: 10, coordinates: [17.682, 75.932] }
    ]
  },
  {
    id: 'BUS-03',
    routeNumber: 'Route 03',
    routeName: 'Route 03 (Old IMS Jule Solapur to Campus)',
    vehicleNumber: 'MH-06/S-9303',
    driverName: 'Dattatray Mane (Demo Driver)',
    driverPhone: '+91 98000 00003 (Sample)',
    attendantName: 'Mahesh Pawar (Demo Attendant)',
    capacity: 55,
    currentOccupancy: 49,
    status: 'In Transit',
    speed: 30,
    etaNextStop: '07:31 AM (Demo)',
    nextStop: 'Zudio Showroom',
    currentStopIndex: 6,
    fuelLevel: 75,
    lat: 17.648,
    lng: 75.898,
    lastGpsUpdate: 'Live Corridor Tracking',
    scheduleNote: 'Sample schedule: 24 Aug 2026 – 12 Sep 2026',
    stops: [
      { id: 'R3-01', name: 'Old IMS School – Jule Solapur', scheduledTime: '07:22 AM', order: 1, coordinates: [17.632, 75.891] },
      { id: 'R3-02', name: 'D\'mart – Jule Solapur', scheduledTime: '07:23 AM', order: 2, coordinates: [17.634, 75.893] },
      { id: 'R3-03', name: 'Govindshri Mangalkaryalay Chowk', scheduledTime: '07:25 AM', order: 3, coordinates: [17.638, 75.895] },
      { id: 'R3-04', name: 'Bharti Vidhyapeeth', scheduledTime: '07:27 AM', order: 4, coordinates: [17.641, 75.896] },
      { id: 'R3-05', name: 'ITI College Gate', scheduledTime: '07:28 AM', order: 5, coordinates: [17.644, 75.897] },
      { id: 'R3-06', name: 'Patrakar Bhavan', scheduledTime: '07:30 AM', order: 6, coordinates: [17.646, 75.8975] },
      { id: 'R3-07', name: 'Zudio Showroom', scheduledTime: '07:31 AM', order: 7, coordinates: [17.648, 75.898] },
      { id: 'R3-08', name: 'Mahaveer Chowk (LFC school turning)', scheduledTime: '07:32 AM', order: 8, coordinates: [17.651, 75.899] },
      { id: 'R3-09', name: 'Gandhi Nagar-Heritage Lawns', scheduledTime: '07:33 AM', order: 9, coordinates: [17.653, 75.901] },
      { id: 'R3-10', name: 'Jagdamba Chowk-Lakshar', scheduledTime: '07:35 AM', order: 10, coordinates: [17.656, 75.903] },
      { id: 'R3-11', name: 'Civil Hospital Chowk', scheduledTime: '07:37 AM', order: 11, coordinates: [17.66, 75.906] },
      { id: 'R3-12', name: 'Saath Rasta (Sangmeshwar School)', scheduledTime: '07:41 AM', order: 12, coordinates: [17.664, 75.91] },
      { id: 'R3-13', name: 'Railway Station', scheduledTime: '07:43 AM', order: 13, coordinates: [17.668, 75.914] },
      { id: 'R3-14', name: 'Annabhau Sathe Chowk-Bhaiya Chowk', scheduledTime: '07:44 AM', order: 14, coordinates: [17.671, 75.917] },
      { id: 'R3-15', name: 'Navives Police Chowki', scheduledTime: '07:45 AM', order: 15, coordinates: [17.674, 75.92] },
      { id: 'R3-16', name: 'Old Puna Naka Circle', scheduledTime: '07:48 AM', order: 16, coordinates: [17.678, 75.924] },
      { id: 'R3-17', name: 'MIT-VPU Campus', scheduledTime: '08:10 AM', order: 17, coordinates: [17.682, 75.932] }
    ]
  },
  {
    id: 'BUS-04',
    routeNumber: 'Route 04',
    routeName: 'Route 04 (Asara Chowk to Campus)',
    vehicleNumber: 'MH-14/GD-1730',
    driverName: 'Pandurang Patil (Demo Driver)',
    driverPhone: '+91 98000 00004 (Sample)',
    attendantName: 'Kiran Waghmare (Demo Attendant)',
    capacity: 50,
    currentOccupancy: 35,
    status: 'In Transit',
    speed: 28,
    etaNextStop: '07:30 AM (Demo)',
    nextStop: 'Ashok Chowk-Petrol Pump',
    currentStopIndex: 2,
    fuelLevel: 90,
    lat: 17.662,
    lng: 75.912,
    lastGpsUpdate: 'Live Corridor Tracking',
    scheduleNote: 'Sample schedule: 24 Aug 2026 – 12 Sep 2026',
    stops: [
      { id: 'R4-01', name: 'Asara Chowk', scheduledTime: '07:20 AM', order: 1, coordinates: [17.645, 75.92] },
      { id: 'R4-02', name: 'Kumtha Naka Chowk', scheduledTime: '07:25 AM', order: 2, coordinates: [17.652, 75.918] },
      { id: 'R4-03', name: 'Ashok Chowk-Petrol Pump', scheduledTime: '07:30 AM', order: 3, coordinates: [17.662, 75.912] },
      { id: 'R4-04', name: 'Akkalkot Road-Pani Taki Chowk', scheduledTime: '07:32 AM', order: 4, coordinates: [17.666, 75.914] },
      { id: 'R4-05', name: 'Jodbasavanna Chowk', scheduledTime: '07:35 AM', order: 5, coordinates: [17.669, 75.916] },
      { id: 'R4-06', name: 'Old Boramani Naka', scheduledTime: '07:40 AM', order: 6, coordinates: [17.671, 75.919] },
      { id: 'R4-07', name: 'Dayanand College', scheduledTime: '07:42 AM', order: 7, coordinates: [17.673, 75.921] },
      { id: 'R4-08', name: 'Priyanka Chowk', scheduledTime: '07:43 AM', order: 8, coordinates: [17.674, 75.923] },
      { id: 'R4-09', name: 'Rupabhavani Mandir Circle', scheduledTime: '07:45 AM', order: 9, coordinates: [17.676, 75.925] },
      { id: 'R4-10', name: 'Balidan Chowk', scheduledTime: '07:47 AM', order: 10, coordinates: [17.678, 75.927] },
      { id: 'R4-11', name: 'Balives Chowk-Kawle Medical', scheduledTime: '07:50 AM', order: 11, coordinates: [17.68, 75.929] },
      { id: 'R4-12', name: 'MIT-VPU Campus', scheduledTime: '08:10 AM', order: 12, coordinates: [17.682, 75.932] }
    ]
  }
];

export const SEED_STUDENTS = [
  {
    id: 'MITVPU-2024-CSE-042',
    name: 'Aryan Kulkarni',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    course: 'B.Tech Computer Science and Engineering (CSE)',
    department: 'School of Computing',
    specialization: 'Cloud & Distributed Systems',
    academicYear: '3rd Year',
    semester: 'Semester 5',
    phone: '+91 98000 00101',
    parentContact: '+91 98000 00102',
    parentName: 'Mrs. Ananya Kulkarni',
    parentEmail: 'ananya.kulkarni@example.com',
    assignedBus: 'BUS-01',
    assignedRoute: 'Route 01',
    pickupStop: 'Vimantal Gate',
    scheduledTime: '07:15 AM',
    seatNumber: 'Seat 14A',
    biometricStatus: 'Enrolled',
    status: 'Active',
    currentTripStatus: 'Boarded',
    lastBoardingTime: '07:15 AM',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2023-AIML-018',
    name: 'Sneha Joshi',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    course: 'B.Tech Artificial Intelligence and Machine Learning (AI & ML)',
    department: 'School of Computing',
    specialization: 'Computer Vision & Cognitive Systems',
    academicYear: '4th Year',
    semester: 'Semester 7',
    phone: '+91 98000 00103',
    parentContact: '+91 98000 00104',
    parentName: 'Mr. Vivek Joshi',
    assignedBus: 'BUS-01',
    assignedRoute: 'Route 01',
    pickupStop: 'Saiful Chowk',
    scheduledTime: '07:27 AM',
    seatNumber: 'Seat 08B',
    biometricStatus: 'Enrolled',
    status: 'Active',
    currentTripStatus: 'Boarded',
    lastBoardingTime: '07:26 AM',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2025-MCA-009',
    name: 'Rohan Patil',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    course: 'MCA',
    department: 'School of Computing',
    specialization: 'Enterprise Cloud Architecture',
    academicYear: '2nd Year',
    semester: 'Semester 3',
    phone: '+91 98000 00105',
    parentContact: '+91 98000 00106',
    parentName: 'Mr. Dilip Patil',
    assignedBus: 'BUS-02',
    assignedRoute: 'Route 02',
    pickupStop: 'Antrolikar Nagar-Wellness Medical',
    scheduledTime: '07:00 AM',
    seatNumber: 'Seat 22C',
    biometricStatus: 'Enrolled',
    status: 'Active',
    currentTripStatus: 'Boarded',
    lastBoardingTime: '07:01 AM',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2026-BCA-061',
    name: 'Aditya Shinde',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    course: 'BCA',
    department: 'School of Computing',
    specialization: 'Web & Mobile App Development',
    academicYear: '1st Year',
    semester: 'Semester 1',
    phone: '+91 98000 00107',
    parentContact: '+91 98000 00108',
    parentName: 'Mr. Arvind Shinde',
    assignedBus: 'BUS-03',
    assignedRoute: 'Route 03',
    pickupStop: 'Zudio Showroom',
    scheduledTime: '07:31 AM',
    seatNumber: 'Seat 18B',
    biometricStatus: 'Pending',
    status: 'Active',
    currentTripStatus: 'Pending',
    lastBoardingTime: '—',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2024-BBA-033',
    name: 'Priyanka More',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    course: 'BBA',
    department: 'School of Business',
    specialization: 'Digital Marketing & E-Commerce',
    academicYear: '3rd Year',
    semester: 'Semester 5',
    phone: '+91 98000 00109',
    parentContact: '+91 98000 00110',
    parentName: 'Mrs. Sunita More',
    assignedBus: 'BUS-04',
    assignedRoute: 'Route 04',
    pickupStop: 'Asara Chowk',
    scheduledTime: '07:20 AM',
    seatNumber: 'Seat 11A',
    biometricStatus: 'Enrolled',
    status: 'Active',
    currentTripStatus: 'Boarded',
    lastBoardingTime: '07:21 AM',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2025-MBA-005',
    name: 'Neha Sawant',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    course: 'MBA',
    department: 'School of Business',
    specialization: 'Supply Chain & Global Logistics Management',
    academicYear: '2nd Year',
    semester: 'Semester 3',
    phone: '+91 98000 00111',
    parentContact: '+91 98000 00112',
    parentName: 'Mr. Santosh Sawant',
    assignedBus: 'BUS-02',
    assignedRoute: 'Route 02',
    pickupStop: 'Shelgi Bridge',
    scheduledTime: '07:48 AM',
    seatNumber: 'Seat 03A',
    biometricStatus: 'Enrolled',
    status: 'Active',
    currentTripStatus: 'Pending',
    lastBoardingTime: '—',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2026-BDES-014',
    name: 'Ananya Rao',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80',
    course: 'Bachelor of Design (B.Des)',
    department: 'School of Design',
    specialization: 'User Experience (UX) & UI Design',
    academicYear: '1st Year',
    semester: 'Semester 1',
    phone: '+91 98000 00113',
    parentContact: '+91 98000 00114',
    parentName: 'Dr. Anand Rao',
    assignedBus: 'BUS-03',
    assignedRoute: 'Route 03',
    pickupStop: 'Patrakar Bhavan',
    scheduledTime: '07:30 AM',
    seatNumber: 'Seat 07C',
    biometricStatus: 'Enrolled',
    status: 'Active',
    currentTripStatus: 'Pending',
    lastBoardingTime: '—',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2026-MDES-007',
    name: 'Meera Kulkarni',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    course: 'Master of Design (M.Des)',
    department: 'School of Design',
    specialization: 'Strategic Design Innovation',
    academicYear: '1st Year',
    semester: 'Semester 1',
    phone: '+91 98000 00115',
    parentContact: '+91 98000 00116',
    parentName: 'Mr. Sudhir Kulkarni',
    assignedBus: 'BUS-03',
    assignedRoute: 'Route 03',
    pickupStop: 'Bharti Vidhyapeeth',
    scheduledTime: '07:27 AM',
    seatNumber: 'Seat 21A',
    biometricStatus: 'Enrolled',
    status: 'Active',
    currentTripStatus: 'Pending',
    lastBoardingTime: '—',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2025-BPHARM-022',
    name: 'Sakshi Chavan',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    course: 'Bachelor of Pharmacy (B.Pharm)',
    department: 'School of Pharmacy',
    specialization: 'Pharmaceutics & Formulation Technology',
    academicYear: '2nd Year',
    semester: 'Semester 3',
    phone: '+91 98000 00117',
    parentContact: '+91 98000 00118',
    parentName: 'Mr. Rajendra Chavan',
    assignedBus: 'BUS-02',
    assignedRoute: 'Route 02',
    pickupStop: 'Market Yard Front Gate',
    scheduledTime: '07:37 AM',
    seatNumber: 'Seat 28B',
    biometricStatus: 'Pending',
    status: 'Active',
    currentTripStatus: 'Pending',
    lastBoardingTime: '—',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2026-DPHARM-011',
    name: 'Kunal Gaikwad',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    course: 'Diploma in Pharmacy (D.Pharm)',
    department: 'School of Pharmacy',
    specialization: 'Hospital & Clinical Pharmacy Practice',
    academicYear: '1st Year',
    semester: 'Semester 1',
    phone: '+91 98000 00119',
    parentContact: '+91 98000 00120',
    parentName: 'Mr. Suresh Gaikwad',
    assignedBus: 'BUS-02',
    assignedRoute: 'Route 02',
    pickupStop: 'Akkalkot MIDC Police Chowki',
    scheduledTime: '07:10 AM',
    seatNumber: 'Seat 15C',
    biometricStatus: 'Pending',
    status: 'Active',
    currentTripStatus: 'Pending',
    lastBoardingTime: '—',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2024-CSE-077',
    name: 'Tanvi Deshpande',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    course: 'B.Tech Computer Science and Engineering (CSE)',
    department: 'School of Computing',
    specialization: 'Cybersecurity & Network Defense',
    academicYear: '3rd Year',
    semester: 'Semester 5',
    phone: '+91 98000 00121',
    parentContact: '+91 98000 00122',
    parentName: 'Mrs. Rekha Deshpande',
    assignedBus: 'BUS-03',
    assignedRoute: 'Route 03',
    pickupStop: 'D\'mart – Jule Solapur',
    scheduledTime: '07:23 AM',
    seatNumber: 'Seat 05A',
    biometricStatus: 'Enrolled',
    status: 'Active',
    currentTripStatus: 'Boarded',
    lastBoardingTime: '07:24 AM',
    lastDepartureTime: '—'
  },
  {
    id: 'MITVPU-2025-BBA-019',
    name: 'Omkar Jagtap',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    course: 'BBA',
    department: 'School of Business',
    specialization: 'Financial Services & Banking',
    academicYear: '2nd Year',
    semester: 'Semester 3',
    phone: '+91 98000 00123',
    parentContact: '+91 98000 00124',
    parentName: 'Mr. Vitthal Jagtap',
    assignedBus: 'BUS-04',
    assignedRoute: 'Route 04',
    pickupStop: 'Dayanand College',
    scheduledTime: '07:42 AM',
    seatNumber: 'Seat 25D',
    biometricStatus: 'Enrolled',
    status: 'Active',
    currentTripStatus: 'Pending',
    lastBoardingTime: '—',
    lastDepartureTime: '—'
  }
];

export const SEED_BOARDING_RECORDS = [
  {
    id: 'REC-2026-001',
    studentId: 'MITVPU-2024-CSE-042',
    studentName: 'Aryan Kulkarni',
    course: 'B.Tech Computer Science and Engineering (CSE)',
    busId: 'BUS-01',
    routeNumber: 'Route 01',
    stopName: 'Vimantal Gate',
    eventType: 'Boarding',
    method: 'Prototype Identification',
    confidence: '99.4%',
    timestamp: '07:15:22 AM',
    date: '2026-11-15',
    verified: true,
    tripId: 'TRIP-20261115-BUS01'
  },
  {
    id: 'REC-2026-002',
    studentId: 'MITVPU-2023-AIML-018',
    studentName: 'Sneha Joshi',
    course: 'B.Tech Artificial Intelligence and Machine Learning (AI & ML)',
    busId: 'BUS-01',
    routeNumber: 'Route 01',
    stopName: 'Saiful Chowk',
    eventType: 'Boarding',
    method: 'Prototype Identification',
    confidence: '98.8%',
    timestamp: '07:26:40 AM',
    date: '2026-11-15',
    verified: true,
    tripId: 'TRIP-20261115-BUS01'
  },
  {
    id: 'REC-2026-003',
    studentId: 'MITVPU-2025-MCA-009',
    studentName: 'Rohan Patil',
    course: 'MCA',
    busId: 'BUS-02',
    routeNumber: 'Route 02',
    stopName: 'Antrolikar Nagar-Wellness Medical',
    eventType: 'Boarding',
    method: 'Prototype Identification',
    confidence: '99.1%',
    timestamp: '07:01:10 AM',
    date: '2026-11-15',
    verified: true,
    tripId: 'TRIP-20261115-BUS02'
  },
  {
    id: 'REC-2026-004',
    studentId: 'MITVPU-2024-CSE-077',
    studentName: 'Tanvi Deshpande',
    course: 'B.Tech Computer Science and Engineering (CSE)',
    busId: 'BUS-03',
    routeNumber: 'Route 03',
    stopName: 'D\'mart – Jule Solapur',
    eventType: 'Boarding',
    method: 'Simulated Fingerprint',
    confidence: '99.7%',
    timestamp: '07:24:05 AM',
    date: '2026-11-15',
    verified: true,
    tripId: 'TRIP-20261115-BUS03'
  },
  {
    id: 'REC-2026-005',
    studentId: 'MITVPU-2024-BBA-033',
    studentName: 'Priyanka More',
    course: 'BBA',
    busId: 'BUS-04',
    routeNumber: 'Route 04',
    stopName: 'Asara Chowk',
    eventType: 'Boarding',
    method: 'Prototype Identification',
    confidence: '99.5%',
    timestamp: '07:21:18 AM',
    date: '2026-11-15',
    verified: true,
    tripId: 'TRIP-20261115-BUS04'
  }
];

export const SEED_NOTIFICATIONS = [
  {
    id: '1',
    title: 'Student Boarding',
    description: 'Aryan Kulkarni (B.Tech CSE) logged at Bus 01 doorway scanner (Vimantal Gate Stop). Boarding verified successfully.',
    category: 'boarding',
    time: '8 mins ago',
    date: '2026-11-15',
    timestamp: '07:15 AM',
    type: 'success',
    read: false,
    studentId: 'MITVPU-2024-CSE-042',
    studentName: 'Aryan Kulkarni',
    busId: 'BUS-01',
    routeNumber: 'Route 01',
    recipientRole: 'all'
  },
  {
    id: '2',
    title: 'Campus Departure / Drop-Off',
    description: 'Rohan Deshmukh safely departed Bus 02 at MIT-VPU Campus Terminal. Trip concluded.',
    category: 'departure',
    time: '18 mins ago',
    date: '2026-11-15',
    timestamp: '08:05 AM',
    type: 'info',
    read: false,
    studentId: 'MITVPU-2025-AIML-019',
    studentName: 'Rohan Deshmukh',
    busId: 'BUS-02',
    routeNumber: 'Route 02',
    recipientRole: 'all'
  },
  {
    id: '3',
    title: 'Transit Delay Alert',
    description: 'Route 03 (BUS-03) delayed by ~7 minutes due to municipal traffic near Saath Rasta. Revised ETA to campus: 08:22 AM.',
    category: 'delay',
    time: '24 mins ago',
    date: '2026-11-15',
    timestamp: '07:48 AM',
    type: 'warning',
    read: false,
    busId: 'BUS-03',
    routeNumber: 'Route 03',
    recipientRole: 'all'
  },
  {
    id: '4',
    title: 'Campus Fleet Arrival',
    description: 'Bus 01 (MH-42/AF-4043) arrived at MIT Vishwaprayag University Central Porch on schedule.',
    category: 'arrival',
    time: '35 mins ago',
    date: '2026-11-15',
    timestamp: '08:10 AM',
    type: 'success',
    read: false,
    studentId: 'MITVPU-2024-CSE-042',
    studentName: 'Aryan Kulkarni',
    busId: 'BUS-01',
    routeNumber: 'Route 01',
    recipientRole: 'all'
  },
  {
    id: '5',
    title: 'Ward Boarding Confirmation',
    description: 'Aryan Kulkarni entered Bus 01. Parent push notification transmitted via SMS/Portal gateway.',
    category: 'boarding',
    time: '42 mins ago',
    date: '2026-11-15',
    timestamp: '07:16 AM',
    type: 'success',
    read: true,
    studentId: 'MITVPU-2024-CSE-042',
    studentName: 'Aryan Kulkarni',
    busId: 'BUS-01',
    routeNumber: 'Route 01',
    recipientRole: 'parent'
  },
  {
    id: '6',
    title: 'Transit Delay Advisory',
    description: 'Route 01 minor signal delay of 3 mins cleared near Antrolikar Nagar. Driver proceeding towards next stop.',
    category: 'delay',
    time: '50 mins ago',
    date: '2026-11-15',
    timestamp: '07:22 AM',
    type: 'warning',
    read: true,
    busId: 'BUS-01',
    routeNumber: 'Route 01',
    studentId: 'MITVPU-2024-CSE-042',
    recipientRole: 'parent'
  },
  {
    id: '7',
    title: 'Evening Campus Departure Scheduled',
    description: 'Scheduled evening return trip for Route 01 will depart MIT-VPU Campus Porch at 04:45 PM.',
    category: 'departure',
    time: '1 hour ago',
    date: '2026-11-15',
    timestamp: '07:00 AM',
    type: 'info',
    read: true,
    busId: 'BUS-01',
    routeNumber: 'Route 01',
    studentId: 'MITVPU-2024-CSE-042',
    recipientRole: 'student'
  },
  {
    id: '8',
    title: 'Bus 04 Campus Arrival',
    description: 'Bus 04 (MH-13/V-5050) completed morning pickup run from Soregaon / Shelgi to MIT-VPU Campus.',
    category: 'arrival',
    time: '1 hour ago',
    date: '2026-11-15',
    timestamp: '08:08 AM',
    type: 'success',
    read: true,
    busId: 'BUS-04',
    routeNumber: 'Route 04',
    recipientRole: 'all'
  }
];

export const seedDatabase = async () => {
  try {
    console.log('[Seed] Seeding database with initial VisionTrack data...');

    // 1. Seed Departments
    for (const dept of SEED_DEPARTMENTS) {
      await Department.findOneAndUpdate({ name: dept.name }, dept, { upsert: true, new: true });
    }
    console.log(`[Seed] Seeded ${SEED_DEPARTMENTS.length} departments.`);

    // 2. Seed Courses
    for (const crs of SEED_COURSES) {
      await Course.findOneAndUpdate({ id: crs.id }, crs, { upsert: true, new: true });
    }
    console.log(`[Seed] Seeded ${SEED_COURSES.length} courses.`);

    // 3. Seed Buses
    for (const b of SEED_BUSES) {
      await Bus.findOneAndUpdate({ id: b.id }, b, { upsert: true, new: true });
    }
    console.log(`[Seed] Seeded ${SEED_BUSES.length} buses.`);

    // 4. Seed Students
    for (const std of SEED_STUDENTS) {
      await Student.findOneAndUpdate({ id: std.id }, std, { upsert: true, new: true });
    }
    console.log(`[Seed] Seeded ${SEED_STUDENTS.length} students.`);

    // 5. Seed Boarding Records
    for (const rec of SEED_BOARDING_RECORDS) {
      await BoardingRecord.findOneAndUpdate({ id: rec.id }, rec, { upsert: true, new: true });
    }
    console.log(`[Seed] Seeded ${SEED_BOARDING_RECORDS.length} boarding records.`);

    // 6. Seed Notifications
    for (const notif of SEED_NOTIFICATIONS) {
      await Notification.findOneAndUpdate({ id: notif.id }, notif, { upsert: true, new: true });
    }
    console.log(`[Seed] Seeded ${SEED_NOTIFICATIONS.length} notifications.`);

    // 7. Seed Demo Users matching frontend DEMO_CREDENTIALS
    const demoUsers = [
      {
        name: 'Dr. Robert Vance',
        email: 'admin@mitvpu.ac.in',
        username: 'admin',
        password: 'password123',
        role: 'admin',
        roleLabel: 'Administrator',
        roleTitle: 'Director of Transport & Campus Operations',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        phone: '+91 98000 00010'
      },
      {
        name: 'Marcus Chen',
        email: 'transport@mitvpu.ac.in',
        username: 'staff',
        password: 'password123',
        role: 'staff',
        roleLabel: 'Transport Staff',
        roleTitle: 'Route Operations Supervisor (BUS-01)',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        phone: '+91 98000 00020'
      },
      {
        name: 'Mrs. Ananya Kulkarni',
        email: 'ananya.kulkarni@example.com',
        username: 'parent',
        password: 'password123',
        role: 'parent',
        roleLabel: 'Parent / Guardian',
        roleTitle: 'Parent of Aryan Kulkarni (B.Tech CSE)',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        phone: '+91 98000 00102',
        wardStudentId: 'MITVPU-2024-CSE-042'
      },
      {
        name: 'Aryan Kulkarni',
        email: 'aryan.k@student.mitvpu.ac.in',
        username: 'mitvpu-2024-cse-042',
        password: 'password123',
        role: 'student',
        roleLabel: 'University Student',
        roleTitle: 'B.Tech CSE • Sem 5 • 3rd Year',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
        phone: '+91 98000 00101',
        studentId: 'MITVPU-2024-CSE-042'
      }
    ];

    for (const u of demoUsers) {
      const existing = await User.findOne({
        $or: [{ email: u.email }, { username: u.username }]
      });
      if (!existing) {
        await User.create(u);
      } else {
        existing.name = u.name;
        existing.role = u.role;
        existing.roleLabel = u.roleLabel;
        existing.roleTitle = u.roleTitle;
        existing.avatar = u.avatar;
        existing.password = u.password;
        existing.studentId = u.studentId || '';
        existing.wardStudentId = u.wardStudentId || '';
        await existing.save();
      }
    }
    console.log(`[Seed] Seeded ${demoUsers.length} core demo users.`);

    console.log('[Seed] Database initialization and seeding completed successfully!');
  } catch (err) {
    console.error('[Seed] Error seeding database:', err.message);
    throw err;
  }
};

// If run directly via CLI (e.g. `npm run seed`)
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase();
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error('[Seed Script Error]:', err);
      process.exit(1);
    }
  })();
}

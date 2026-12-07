import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import {
  Users,
  Search,
  Filter,
  UserPlus,
  Edit2,
  Eye,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  ScanFace,
  Bus,
  BookOpen,
  GraduationCap,
  Plus,
  ShieldCheck,
  AlertTriangle,
  Building2,
  Layers,
  X,
  RotateCcw,
  SlidersHorizontal,
  Mail,
  Camera,
  CameraOff,
  CheckCircle2,
  Link2,
  UserCheck,
  Loader2
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useTransport } from '../../context/TransportContext';
import {
  UNIVERSITY_DEPARTMENTS,
  PROGRAM_SPECIALIZATIONS,
  ALL_ACADEMIC_YEARS,
  ALL_SEMESTERS
} from '../../data/mockData';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function StudentManagement() {
  const {
    students,
    courses,
    buses,
    loadingStudents,
    studentError,
    fetchStudents,
    addStudent,
    updateStudent,
    toggleStudentStatus,
    deleteStudent,
    addCourse,
    deleteCourse
  } = useTransport();
  const navigate = useNavigate();

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search & Multi-Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [academicYearFilter, setAcademicYearFilter] = useState('ALL');
  const [semesterFilter, setSemesterFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [busFilter, setBusFilter] = useState('ALL');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showCourseModal, setShowCourseModal] = useState(false);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState(null);

  // Parent Search & Selection State for Add Student Modal
  const [parentSearchQuery, setParentSearchQuery] = useState('');
  const [parentSearchResults, setParentSearchResults] = useState([]);
  const [isSearchingParents, setIsSearchingParents] = useState(false);
  const [selectedParentAccount, setSelectedParentAccount] = useState(null);

  // Webcam & Biometric Capture State for Add Student Modal
  const addVideoRef = useRef(null);
  const addCanvasRef = useRef(null);
  const addStreamRef = useRef(null);
  const [isAddCameraActive, setIsAddCameraActive] = useState(false);
  const [addCapturedPhoto, setAddCapturedPhoto] = useState(null);
  const [addCameraError, setAddCameraError] = useState(null);
  const [isEnrollingBiometric, setIsEnrollingBiometric] = useState(false);

  // Stop camera when unmounting
  useEffect(() => {
    return () => {
      stopAddCamera();
    };
  }, []);

  const getAuthToken = () => {
    return localStorage.getItem('visiontrack_token') || '';
  };

  const getAuthHeaders = () => {
    const token = getAuthToken();
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  };

  const startAddCamera = async () => {
    setAddCameraError(null);
    setAddCapturedPhoto(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        },
        audio: false
      });
      addStreamRef.current = stream;
      if (addVideoRef.current) {
        addVideoRef.current.srcObject = stream;
        addVideoRef.current.play();
      }
      setIsAddCameraActive(true);
    } catch (err) {
      console.error('Camera access error:', err);
      setAddCameraError('Unable to access webcam. Please verify browser camera permissions.');
      setIsAddCameraActive(false);
    }
  };

  const stopAddCamera = () => {
    if (addStreamRef.current) {
      addStreamRef.current.getTracks().forEach(track => track.stop());
      addStreamRef.current = null;
    }
    if (addVideoRef.current) {
      addVideoRef.current.srcObject = null;
    }
    setIsAddCameraActive(false);
  };

  const captureAddPhoto = () => {
    if (!addVideoRef.current || !addCanvasRef.current) return;
    const video = addVideoRef.current;
    const canvas = addCanvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setAddCapturedPhoto(dataUrl);
    stopAddCamera();
  };

  const retakeAddPhoto = () => {
    setAddCapturedPhoto(null);
    startAddCamera();
  };

  const handleSearchParentsInAdd = async (query) => {
    if (!query || !query.trim()) return;
    setIsSearchingParents(true);
    try {
      const res = await fetch(`${API_BASE}/parents/search?q=${encodeURIComponent(query.trim())}`, {
        headers: getAuthHeaders(),
        credentials: 'include'
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setParentSearchResults(json.data?.parents || []);
      } else {
        setParentSearchResults([]);
      }
    } catch (err) {
      console.warn('Parent search error:', err.message);
      setParentSearchResults([]);
    } finally {
      setIsSearchingParents(false);
    }
  };

  const handleCloseAddModal = () => {
    stopAddCamera();
    setShowAddModal(false);
  };

  // Lock background body scrolling when any modal is open
  useEffect(() => {
    if (showAddModal || showEditModal || showViewModal || showCourseModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showAddModal, showEditModal, showViewModal, showCourseModal]);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    name: '',
    id: '',
    email: '',
    course: courses[0]?.name || 'B.Tech Computer Science and Engineering (CSE)',
    department: 'School of Computing',
    specialization: 'Cloud & Distributed Systems',
    academicYear: '1st Year',
    semester: 'Semester 1',
    phone: '',
    parentContact: '',
    parentName: '',
    parentEmail: '',
    parentPassword: '',
    assignedBus: buses[0]?.id || 'BUS-01',
    assignedRoute: buses[0]?.routeNumber || 'Route 01',
    pickupStop: buses[0]?.stops[0]?.name || 'Campus Stop',
    scheduledTime: buses[0]?.stops[0]?.scheduledTime || '07:15 AM',
    seatNumber: 'Seat 01A',
    biometricStatus: 'Pending',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  });

  // Course Add Form State
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseLevel, setNewCourseLevel] = useState('UG'); // 'UG' | 'PG' | 'Diploma'
  const [newCourseDept, setNewCourseDept] = useState(UNIVERSITY_DEPARTMENTS[0]);
  const [newCourseDuration, setNewCourseDuration] = useState(4);

  // Helper: Get available academic years and semesters based on course duration
  const getProgramDuration = (courseName) => {
    const course = courses.find(c => c.name === courseName);
    if (!course) return 4;
    return course.durationYears || (course.level === 'UG' ? 4 : 2);
  };

  const getAvailableYears = (courseName) => {
    const duration = getProgramDuration(courseName);
    return ALL_ACADEMIC_YEARS.slice(0, duration);
  };

  const getAvailableSemesters = (courseName, yearName = null) => {
    const duration = getProgramDuration(courseName);
    const maxSemesters = duration * 2;
    const allProgramSemesters = ALL_SEMESTERS.slice(0, maxSemesters);

    if (!yearName) return allProgramSemesters;

    if (yearName === '1st Year') return allProgramSemesters.slice(0, 2);
    if (yearName === '2nd Year') return allProgramSemesters.slice(2, 4);
    if (yearName === '3rd Year') return allProgramSemesters.slice(4, 6);
    if (yearName === '4th Year') return allProgramSemesters.slice(6, 8);

    return allProgramSemesters;
  };

  const getSpecializationOptions = (courseName) => {
    return PROGRAM_SPECIALIZATIONS[courseName] || [
      'General Specialization',
      'Advanced Studies',
      'Applied Practicum',
      'Interdisciplinary Track'
    ];
  };

  // Handle Course Change in Add / Edit form (Auto populates department and adjusts duration)
  const handleCourseChange = (selectedCourseName) => {
    const matchedCourse = courses.find(c => c.name === selectedCourseName);
    const autoDept = matchedCourse?.department || 'School of Computing';
    const specs = getSpecializationOptions(selectedCourseName);

    setFormData(prev => ({
      ...prev,
      course: selectedCourseName,
      department: autoDept,
      specialization: specs[0] || 'General Studies',
      academicYear: '1st Year',
      semester: 'Semester 1'
    }));
  };

  const handleYearChange = (yearName) => {
    const availableSems = getAvailableSemesters(formData.course, yearName);
    setFormData(prev => ({
      ...prev,
      academicYear: yearName,
      semester: availableSems[0] || 'Semester 1'
    }));
  };

  const handleBusChange = (busId) => {
    const bus = buses.find(b => b.id === busId);
    setFormData(prev => ({
      ...prev,
      assignedBus: busId,
      assignedRoute: bus?.routeNumber || 'Route 01',
      pickupStop: bus?.stops[0]?.name || '',
      scheduledTime: bus?.stops[0]?.scheduledTime || '',
    }));
  };

  const handleStopChange = (stopName) => {
    const bus = buses.find(b => b.id === formData.assignedBus);
    const stop = bus?.stops.find(s => s.name === stopName);
    setFormData(prev => ({
      ...prev,
      pickupStop: stopName,
      scheduledTime: stop?.scheduledTime || prev.scheduledTime
    }));
  };

  // Distinct departments from university departments, courses, and registered students
  const departmentsList = useMemo(() => {
    const depts = new Set(UNIVERSITY_DEPARTMENTS);
    courses.forEach(c => c.department && depts.add(c.department));
    students.forEach(s => s.department && depts.add(s.department));
    return Array.from(depts).filter(Boolean);
  }, [courses, students]);

  // Advanced multi-criteria search and combined filter computation
  const filteredStudents = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return students.filter(student => {
      // 1. Search filter: student name, student ID, and email (plus pickupStop and specialization)
      // Safely handles missing optional fields and case-insensitivity
      const matchesSearch = !term || Boolean(
        (student.name?.toLowerCase() || '').includes(term) ||
        (student.id?.toLowerCase() || '').includes(term) ||
        (student.email?.toLowerCase() || '').includes(term) ||
        (student.pickupStop?.toLowerCase() || '').includes(term) ||
        (student.specialization?.toLowerCase() || '').includes(term)
      );

      // 2. Department filter
      const matchesDept = departmentFilter === 'ALL' || student.department === departmentFilter;

      // 3. Academic Course / Program filter
      const matchesCourse = courseFilter === 'ALL' || student.course === courseFilter;

      // 4. Academic Year filter
      const matchesYear = academicYearFilter === 'ALL' || student.academicYear === academicYearFilter;

      // 5. Semester filter
      const matchesSemester = semesterFilter === 'ALL' || student.semester === semesterFilter;

      // 6. Student Status filter (Active / Inactive)
      const matchesStatus = statusFilter === 'ALL' ||
        (student.status?.toLowerCase() || '') === statusFilter.toLowerCase();

      // 7. Assigned Bus filter
      const matchesBus = busFilter === 'ALL' || student.assignedBus === busFilter;

      return matchesSearch && matchesDept && matchesCourse && matchesYear && matchesSemester && matchesStatus && matchesBus;
    });
  }, [students, searchTerm, departmentFilter, courseFilter, academicYearFilter, semesterFilter, statusFilter, busFilter]);

  // Check if any search or filter is currently active
  const hasActiveFilters = Boolean(
    searchTerm.trim() ||
    departmentFilter !== 'ALL' ||
    courseFilter !== 'ALL' ||
    academicYearFilter !== 'ALL' ||
    semesterFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    busFilter !== 'ALL'
  );

  // Count active filter criteria
  const activeFilterCount = [
    Boolean(searchTerm.trim()),
    departmentFilter !== 'ALL',
    courseFilter !== 'ALL',
    academicYearFilter !== 'ALL',
    semesterFilter !== 'ALL',
    statusFilter !== 'ALL',
    busFilter !== 'ALL'
  ].filter(Boolean).length;

  // Clear all search and filter values
  const handleClearFilters = () => {
    setSearchTerm('');
    setDepartmentFilter('ALL');
    setCourseFilter('ALL');
    setAcademicYearFilter('ALL');
    setSemesterFilter('ALL');
    setStatusFilter('ALL');
    setBusFilter('ALL');
  };

  const handleOpenAdd = () => {
    stopAddCamera();
    setSelectedParentAccount(null);
    setAddCapturedPhoto(null);
    setAddCameraError(null);
    setParentSearchQuery('');
    setParentSearchResults([]);
    const defaultCourse = courses[0]?.name || 'B.Tech Computer Science and Engineering (CSE)';
    const autoDept = courses[0]?.department || 'School of Computing';
    const specs = getSpecializationOptions(defaultCourse);
    const randNum = Math.floor(100 + Math.random() * 900);

    setFormData({
      name: '',
      id: `MITVPU-${new Date().getFullYear()}-CSE-${randNum}`,
      email: '',
      course: defaultCourse,
      department: autoDept,
      specialization: specs[0] || 'Cloud & Distributed Systems',
      academicYear: '1st Year',
      semester: 'Semester 1',
      phone: '',
      parentContact: '',
      parentName: '',
      parentEmail: '',
      parentPassword: '',
      assignedBus: buses[0]?.id || 'BUS-01',
      assignedRoute: buses[0]?.routeNumber || 'Route 01',
      pickupStop: buses[0]?.stops[0]?.name || 'Vimantal Gate',
      scheduledTime: buses[0]?.stops[0]?.scheduledTime || '07:15 AM',
      seatNumber: `Seat ${Math.floor(1 + Math.random() * 30)}A`,
      biometricStatus: 'Pending',
      status: 'Active',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (student) => {
    setSelectedStudent(student);
    setFormData({
      ...student,
      email: student.email || ''
    });
    setShowEditModal(true);
  };

  const handleOpenView = (student) => {
    setSelectedStudent(student);
    setShowViewModal(true);
  };

  const handleSaveAdd = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.id) {
      alert('Please fill in required fields: Full Name and University Student ID.');
      return;
    }
    setIsSubmitting(true);
    let enrollmentSuccess = false;
    let parentLinkedSuccess = false;

    try {
      // Step 1: Save student (and auto-provision/link parent User if parentEmail entered)
      const effectiveParentEmail = (selectedParentAccount?.email || formData.parentEmail || '').trim().toLowerCase();
      const studentToSave = {
        ...formData,
        parentName: selectedParentAccount?.name || formData.parentName,
        parentContact: selectedParentAccount?.phone || formData.parentContact,
        parentEmail: effectiveParentEmail,
        parentPassword: !selectedParentAccount && formData.parentPassword ? formData.parentPassword : '',
        biometricStatus: addCapturedPhoto ? 'Pending' : (formData.biometricStatus || 'Pending')
      };
      const savedStudent = await addStudent(studentToSave);
      if (!selectedParentAccount?._id && effectiveParentEmail) {
        parentLinkedSuccess = true;
      }

      // Step 2: Link parent account if chosen
      if (selectedParentAccount?._id) {
        try {
          const linkRes = await fetch(`${API_BASE}/parents/link`, {
            method: 'POST',
            headers: getAuthHeaders(),
            credentials: 'include',
            body: JSON.stringify({
              parentUserId: selectedParentAccount._id,
              studentId: formData.id
            })
          });
          const linkJson = await linkRes.json();
          if (linkRes.ok && linkJson.success) {
            parentLinkedSuccess = true;
          }
        } catch (err) {
          console.warn('Parent linking warning:', err.message);
        }
      }

      // Step 3: Enroll face biometrics if captured
      if (addCapturedPhoto) {
        setIsEnrollingBiometric(true);
        try {
          const rawBase64 = addCapturedPhoto.includes(',')
            ? addCapturedPhoto.split(',')[1]
            : addCapturedPhoto;

          const enrollRes = await fetch(`${API_BASE}/biometrics/enroll`, {
            method: 'POST',
            headers: getAuthHeaders(),
            credentials: 'include',
            body: JSON.stringify({
              studentId: formData.id,
              image: rawBase64
            })
          });
          const enrollJson = await enrollRes.json();
          if (enrollRes.ok && enrollJson.success) {
            enrollmentSuccess = true;
            await updateStudent(formData.id, { biometricStatus: 'Enrolled' });
          } else {
            throw new Error(enrollJson.message || 'Face enrollment failed.');
          }
        } catch (err) {
          console.error('Biometric enrollment error:', err);
          showNotification(`Student registered, but face enrollment notice: ${err.message}`);
        } finally {
          setIsEnrollingBiometric(false);
        }
      }

      stopAddCamera();
      setShowAddModal(false);

      const credNote = savedStudent?.email ? ` (Student login: ${savedStudent.email}${effectiveParentEmail ? `, Parent login: ${effectiveParentEmail}` : ''})` : '';
      if (enrollmentSuccess && parentLinkedSuccess) {
        showNotification(`Student ${formData.name} registered, parent linked, and ArcFace biometrics enrolled!${credNote}`);
      } else if (enrollmentSuccess) {
        showNotification(`Student ${formData.name} registered and face biometrics enrolled into ArcFace.${credNote}`);
      } else if (parentLinkedSuccess) {
        showNotification(`Student ${formData.name} registered and parent account linked.${credNote}`);
      } else {
        showNotification(`Student ${formData.name} successfully registered.${credNote}`);
      }
    } catch (err) {
      alert(`Failed to save student: ${err.message}`);
    } finally {
      setIsSubmitting(false);
      setIsEnrollingBiometric(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updateStudent(selectedStudent.id, formData);
      setShowEditModal(false);
      showNotification(`Student ${formData.name} updated successfully.`);
    } catch (err) {
      alert(`Failed to update student: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCourseSubmit = async (e) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;

    try {
      await addCourse({
        name: newCourseName.trim(),
        level: newCourseLevel,
        department: newCourseDept,
        durationYears: parseInt(newCourseDuration) || (newCourseLevel === 'UG' ? 4 : 2)
      });
      setNewCourseName('');
      showNotification(`Academic program "${newCourseName}" added to university catalogue.`);
    } catch (err) {
      alert(`Failed to add course: ${err.message}`);
    }
  };

  const showNotification = (msg) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  const currentBusStops = buses.find(b => b.id === formData.assignedBus)?.stops || [];
  const formAvailableYears = getAvailableYears(formData.course);
  const formAvailableSemesters = getAvailableSemesters(formData.course, formData.academicYear);
  const formSpecializations = getSpecializationOptions(formData.course);


  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800/40">
              MIT Vishwaprayag University
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
            University Student Directory & Transport Allocation
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Comprehensive student roll across Computing, Management, Design, and Pharmacy programs (Sample Data).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={BookOpen}
            onClick={() => setShowCourseModal(true)}
          >
            Academic Catalogue ({courses.length})
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={UserPlus}
            onClick={handleOpenAdd}
          >
            Add New Student
          </Button>
        </div>
      </div>

      {/* Feedback Alert */}
      {feedbackMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs sm:text-sm flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{feedbackMessage}</span>
          </div>
          <button onClick={() => setFeedbackMessage(null)} className="text-emerald-600 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Backend Sync Error Alert */}
      {studentError && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs sm:text-sm flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>API Notice: {studentError} (Operating in cached offline mode)</span>
          </div>
        </div>
      )}

      {/* Advanced Student Search and Multi-Filter Bar */}
      <Card className="p-4 sm:p-5">
        <div className="space-y-4">
          {/* Card Header: Title & Filter Summary */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shadow-sm">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <span>Student Search &amp; Multi-Filter</span>
                  {hasActiveFilters && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-700">
                      {activeFilterCount} Active
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Search across student names, IDs, emails, or combine department, course, year, semester, and status filters.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                {filteredStudents.length} of {students.length} Students
              </span>
              {hasActiveFilters && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={RotateCcw}
                  onClick={handleClearFilters}
                  className="text-xs"
                >
                  Clear Filters
                </Button>
              )}
            </div>
          </div>

          {/* Search Input Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name, student ID, email address, pickup stop, or specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 bg-white dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full transition-colors"
                title="Clear search query"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* 6-Field Multi-Filter Dropdown Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 pt-1">
            {/* 1. Department Filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Department
              </label>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full py-2 px-3 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm truncate"
              >
                <option value="ALL">All Departments</option>
                {departmentsList.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* 2. Academic Course / Program Filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Academic Course
              </label>
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="w-full py-2 px-3 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm truncate"
              >
                <option value="ALL">All Academic Courses</option>
                {courses.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* 3. Academic Year Filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Academic Year
              </label>
              <select
                value={academicYearFilter}
                onChange={(e) => setAcademicYearFilter(e.target.value)}
                className="w-full py-2 px-3 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm truncate"
              >
                <option value="ALL">All Academic Years</option>
                {ALL_ACADEMIC_YEARS.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            {/* 4. Semester Filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Semester
              </label>
              <select
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
                className="w-full py-2 px-3 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm truncate"
              >
                <option value="ALL">All Semesters</option>
                {ALL_SEMESTERS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* 5. Student Status Filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Student Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full py-2 px-3 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm truncate"
              >
                <option value="ALL">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* 6. Assigned Bus Filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Assigned Bus
              </label>
              <select
                value={busFilter}
                onChange={(e) => setBusFilter(e.target.value)}
                className="w-full py-2 px-3 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm truncate"
              >
                <option value="ALL">All University Buses</option>
                {buses.map(b => (
                  <option key={b.id} value={b.id}>{b.id} – {b.routeNumber}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                Active Filters:
              </span>
              {searchTerm.trim() && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span>Search: &ldquo;{searchTerm}&rdquo;</span>
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="hover:text-emerald-950 dark:hover:text-white transition-colors"
                    title="Remove search filter"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {departmentFilter !== 'ALL' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span>Dept: {departmentFilter}</span>
                  <button
                    type="button"
                    onClick={() => setDepartmentFilter('ALL')}
                    className="hover:text-emerald-950 dark:hover:text-white transition-colors"
                    title="Remove department filter"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {courseFilter !== 'ALL' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span>Course: {courseFilter}</span>
                  <button
                    type="button"
                    onClick={() => setCourseFilter('ALL')}
                    className="hover:text-emerald-950 dark:hover:text-white transition-colors"
                    title="Remove course filter"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {academicYearFilter !== 'ALL' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span>Year: {academicYearFilter}</span>
                  <button
                    type="button"
                    onClick={() => setAcademicYearFilter('ALL')}
                    className="hover:text-emerald-950 dark:hover:text-white transition-colors"
                    title="Remove academic year filter"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {semesterFilter !== 'ALL' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span>{semesterFilter}</span>
                  <button
                    type="button"
                    onClick={() => setSemesterFilter('ALL')}
                    className="hover:text-emerald-950 dark:hover:text-white transition-colors"
                    title="Remove semester filter"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {statusFilter !== 'ALL' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span>Status: {statusFilter}</span>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('ALL')}
                    className="hover:text-emerald-950 dark:hover:text-white transition-colors"
                    title="Remove status filter"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {busFilter !== 'ALL' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <span>Bus: {busFilter}</span>
                  <button
                    type="button"
                    onClick={() => setBusFilter('ALL')}
                    className="hover:text-emerald-950 dark:hover:text-white transition-colors"
                    title="Remove bus filter"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-200 underline ml-1.5 transition-colors"
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      </Card>

      {/* Students Data Table */}
      <Card className="overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
              University Enrolled Students
            </h3>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              Showing {filteredStudents.length} of {students.length}
            </span>
            {hasActiveFilters && (
              <span className="hidden sm:inline-block text-xs font-medium text-slate-500 dark:text-slate-400">
                ({students.length - filteredStudents.length} filtered out)
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100/90 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-700 text-xs uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">University Student</th>
                <th className="py-3.5 px-4">Program & Department</th>
                <th className="py-3.5 px-4">Year & Semester</th>
                <th className="py-3.5 px-4">Bus & Stop</th>
                <th className="py-3.5 px-4">Biometric Status</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-14 px-4 text-center">
                    <div className="max-w-md mx-auto flex flex-col items-center">
                      <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-3.5 shadow-sm">
                        <Search className="w-7 h-7" />
                      </div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                        No Matching Students Found
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-4 text-center leading-relaxed">
                        {hasActiveFilters
                          ? "We couldn't find any student records matching your active search query or selected filter combination. Try adjusting your criteria or clearing filters."
                          : "No students are currently enrolled in the university transport directory."}
                      </p>
                      {hasActiveFilters ? (
                        <div className="flex flex-wrap items-center justify-center gap-2.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={RotateCcw}
                            onClick={handleClearFilters}
                          >
                            Clear All Filters
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            icon={UserPlus}
                            onClick={handleOpenAdd}
                          >
                            Add New Student
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          icon={UserPlus}
                          onClick={handleOpenAdd}
                        >
                          Add First Student
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    {/* Student Info */}
                    <td className="py-3.5 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white text-sm sm:text-base flex items-center gap-1.5 truncate">
                            {student.name}
                          </div>
                          <div className="text-xs sm:text-sm font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                            {student.id}
                          </div>
                          {student.email && (
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[190px]">
                              {student.email}
                            </div>
                          )}
                          <div className="text-xs text-slate-600 dark:text-slate-300 font-medium">{student.phone}</div>
                        </div>
                      </div>
                    </td>

                    {/* Program & Department */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">{student.course}</div>
                      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">{student.department}</div>
                      {student.specialization && (
                        <div className="text-xs text-emerald-700 dark:text-emerald-400 font-mono mt-0.5 font-semibold">
                          {student.specialization}
                        </div>
                      )}
                    </td>

                    {/* Year & Semester */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">{student.academicYear}</div>
                      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">{student.semester}</div>
                    </td>

                    {/* Bus & Stop */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100 text-sm">
                        <Bus className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{student.assignedBus}</span>
                        <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">({student.assignedRoute})</span>
                      </div>
                      <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium mt-0.5">{student.pickupStop}</div>
                      <div className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-400">{student.scheduledTime}</div>
                    </td>

                    {/* Biometric Status */}
                    <td className="py-3.5 px-4">
                      {student.biometricStatus === 'Enrolled' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          Face Enrolled
                        </span>
                      ) : student.biometricStatus === 'Pending' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-800">
                          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          Pending Face ID
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2.5 py-1 rounded-full border border-rose-200 dark:border-rose-800">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                          Not Enrolled
                        </span>
                      )}
                    </td>

                    {/* Active/Inactive Status */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={async () => {
                          try {
                            await toggleStudentStatus(student.id);
                          } catch (err) {
                            console.error(err);
                          }
                        }}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                          student.status === 'Active'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-300 dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700'
                        }`}
                        title="Click to toggle status"
                      >
                        {student.status}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/face-enrollment?student=${student.id}`)}
                          className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Biometric Face Enrollment"
                        >
                          <ScanFace className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        </button>
                        <button
                          onClick={() => handleOpenView(student)}
                          className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="View Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(student)}
                          className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-teal-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Edit Student"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={async () => {
                            if (confirm(`Remove ${student.name} from university directory?`)) {
                              try {
                                await deleteStudent(student.id);
                                showNotification(`Student removed.`);
                              } catch (err) {
                                alert(`Failed to delete student: ${err.message}`);
                              }
                            }
                          }}
                          className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Delete Student"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ADD NEW STUDENT MODAL */}
      {showAddModal && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-hidden">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[calc(100dvh-32px)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Sticky Header */}
            <div className="shrink-0 p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/90 dark:bg-slate-800/80">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">Register University Student</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Complete student enrollment, parent linking & face biometrics in one coherent workflow</p>
              </div>
              <button
                type="button"
                onClick={handleCloseAddModal}
                className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form with Internal Scrollable Body and Sticky Footer */}
            <form onSubmit={handleSaveAdd} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                {/* Personal & ID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      placeholder="e.g. Aryan Kulkarni"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">University Student ID *</label>
                    <input
                      type="text"
                      required
                      value={formData.id}
                      onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-mono text-emerald-800 dark:text-emerald-300 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      placeholder="MITVPU-2026-CSE-001"
                    />
                  </div>
                </div>

                {/* Program & Department (Auto-populated from course) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Academic Program / Course *
                    </label>
                    <select
                      value={formData.course}
                      onChange={(e) => handleCourseChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    >
                      {courses.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Department (Auto-populated / Editable)
                    </label>
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-100/80 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    />
                  </div>
                </div>

                {/* Specialization (Relevant to selected program) */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Program Specialization (Relevant to {formData.course.split('–')[0]})
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    >
                      {formSpecializations.map((spec, idx) => (
                        <option key={idx} value={spec}>{spec}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Or type custom specialization..."
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    />
                  </div>
                </div>

                {/* Year & Semester (Dynamically constrained by program duration) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Academic Year ({formAvailableYears.length} Years Program)
                    </label>
                    <select
                      value={formData.academicYear}
                      onChange={(e) => handleYearChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    >
                      {formAvailableYears.map(y => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                      Semester
                    </label>
                    <select
                      value={formData.semester}
                      onChange={(e) => handleSemesterChange ? handleSemesterChange(e.target.value) : setFormData({ ...formData, semester: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    >
                      {formAvailableSemesters.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Contacts & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Student Mobile Number</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      placeholder="+91 98..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Student Email Address</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      placeholder="e.g. student@student.mitvpu.ac.in"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Parent / Guardian Contact</label>
                    <input
                      type="text"
                      value={formData.parentContact}
                      onChange={(e) => setFormData({ ...formData, parentContact: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      placeholder="+91 94..."
                    />
                  </div>
                </div>

                {/* Transport Assignment */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Bus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> University Transport Allocation
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Assigned University Bus</label>
                      <select
                        value={formData.assignedBus}
                        onChange={(e) => handleBusChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      >
                        {buses.map(b => (
                          <option key={b.id} value={b.id}>{b.id} – {b.routeNumber}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Designated Pickup Stop</label>
                      <select
                        value={formData.pickupStop}
                        onChange={(e) => handleStopChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      >
                        {currentBusStops.map(st => (
                          <option key={st.id} value={st.name}>{st.name} ({st.scheduledTime})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Scheduled Morning Pickup Time</label>
                      <input
                        type="text"
                        value={formData.scheduledTime}
                        readOnly
                        className="w-full px-3.5 py-2.5 bg-slate-100/90 dark:bg-slate-900/60 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-mono font-semibold text-slate-700 dark:text-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Initial Biometric Status</label>
                      <div className="px-3.5 py-2.5 bg-slate-100/90 dark:bg-slate-900/60 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold flex items-center justify-between">
                        <span className={addCapturedPhoto ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'text-amber-700 dark:text-amber-400'}>
                          {addCapturedPhoto ? 'Enrolling on Save (RetinaFace)' : 'Pending Face Scan'}
                        </span>
                        <span className="text-[10px] text-slate-400">Strict DL verification</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Parent / Guardian Account Linking */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Linked Parent / Guardian Account
                    </h4>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Account Linking for Live Tracking & Alerts</span>
                  </div>

                  {selectedParentAccount ? (
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800/50 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-sm">
                          {selectedParentAccount.name?.charAt(0) || 'P'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{selectedParentAccount.name}</p>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-semibold">
                              Selected for Linking
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {selectedParentAccount.email} • {selectedParentAccount.phone || 'No phone'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedParentAccount(null)}
                        className="px-2.5 py-1 text-xs text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                      >
                        Change
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Search registered parents by name, email, or username..."
                            value={parentSearchQuery}
                            onChange={(e) => setParentSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleSearchParentsInAdd(parentSearchQuery);
                              }
                            }}
                            className="w-full pl-8 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                          />
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => handleSearchParentsInAdd(parentSearchQuery)}
                          disabled={isSearchingParents}
                        >
                          {isSearchingParents ? 'Searching...' : 'Search'}
                        </Button>
                      </div>

                      {parentSearchResults.length > 0 && (
                        <div className="max-h-36 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800">
                          {parentSearchResults.map(p => (
                            <div
                              key={p._id}
                              onClick={() => {
                                setSelectedParentAccount(p);
                                setFormData(prev => ({
                                  ...prev,
                                  parentName: p.name || prev.parentName,
                                  parentContact: p.phone || prev.parentContact
                                }));
                                setParentSearchResults([]);
                              }}
                              className="p-2.5 hover:bg-emerald-50 dark:hover:bg-slate-800/70 cursor-pointer flex items-center justify-between transition-colors"
                            >
                              <div>
                                <p className="text-xs font-bold text-slate-900 dark:text-white">{p.name}</p>
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">{p.email} • {p.phone || 'No phone'}</p>
                              </div>
                              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                <Link2 className="w-3 h-3" /> Select
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Optional: Link this student to an existing registered parent account, or enter new parent details below to register &amp; link automatically.
                      </p>

                      {/* Create & Link New Parent Account inline */}
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700/70 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Parent Full Name</label>
                          <input
                            type="text"
                            value={formData.parentName}
                            onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                            placeholder="e.g. Mrs. Ananya Kulkarni"
                            className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Parent Email (Login ID)</label>
                          <input
                            type="email"
                            value={formData.parentEmail}
                            onChange={(e) => setFormData({ ...formData, parentEmail: e.target.value })}
                            placeholder="e.g. parent@example.com"
                            className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">Parent Password</label>
                          <input
                            type="password"
                            value={formData.parentPassword}
                            onChange={(e) => setFormData({ ...formData, parentPassword: e.target.value })}
                            placeholder="Default: password123"
                            className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Webcam Face Biometric Enrollment */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                      <ScanFace className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Deep Learning Face Recognition Enrollment
                    </h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold">
                      RetinaFace + ArcFace
                    </span>
                  </div>

                  {/* Hidden canvas for snapshot rendering */}
                  <canvas ref={addCanvasRef} className="hidden" />

                  {addCameraError && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{addCameraError}</span>
                    </div>
                  )}

                  {addCapturedPhoto ? (
                    <div className="flex flex-col sm:flex-row items-center gap-4 p-3 bg-white dark:bg-slate-900 rounded-xl border border-emerald-300 dark:border-emerald-800/60">
                      <div className="relative w-32 h-32 rounded-xl overflow-hidden border-2 border-emerald-500 shadow-md shrink-0">
                        <img
                          src={addCapturedPhoto}
                          alt="Captured face"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-1.5 right-1.5 bg-emerald-500 text-white rounded-full p-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                      </div>
                      <div className="space-y-1.5 text-center sm:text-left flex-1">
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Face Photo Captured
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                          Pretrained RetinaFace will detect & align facial landmarks, then ArcFace will generate 512-d embeddings upon saving.
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Biometric embeddings are encrypted with AES-256-GCM at rest.
                        </p>
                        <div className="pt-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            icon={RotateCcw}
                            onClick={retakeAddPhoto}
                          >
                            Retake Photo
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : isAddCameraActive ? (
                    <div className="space-y-2.5">
                      <div className="relative w-full aspect-video max-h-60 rounded-2xl bg-black overflow-hidden flex items-center justify-center border-2 border-emerald-500/60 shadow-lg">
                        <video
                          ref={addVideoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover mirror-mode"
                          style={{ transform: 'scaleX(-1)' }}
                        />
                        {/* Viewfinder HUD Overlay */}
                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                          <div className="w-36 h-44 border-2 border-dashed border-emerald-400/80 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center justify-center">
                            <span className="text-[10px] font-mono text-emerald-300 bg-black/60 px-2 py-0.5 rounded-full">
                              Position Face Here
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          Ensure single person, direct frontal gaze, good lighting.
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={stopAddCamera}
                          >
                            Cancel Camera
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="primary"
                            icon={Camera}
                            onClick={captureAddPhoto}
                          >
                            Capture Face
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500">
                          <Camera className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            Enroll Face via Webcam
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Biometric status is currently <span className="font-semibold text-amber-600 dark:text-amber-400">Pending</span>. Capture a face now to enroll automatically.
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        icon={Camera}
                        onClick={startAddCamera}
                      >
                        Start Camera
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Sticky Action Footer */}
              <div className="shrink-0 p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 flex items-center justify-end gap-3">
                <Button type="button" variant="secondary" onClick={handleCloseAddModal}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={isSubmitting || isEnrollingBiometric}>
                  {isEnrollingBiometric
                    ? 'Enrolling Face Biometrics...'
                    : (isSubmitting ? 'Registering Student...' : 'Register University Student')}
                </Button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* EDIT STUDENT MODAL */}
      {showEditModal && selectedStudent && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-hidden">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[calc(100dvh-32px)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Sticky Header */}
            <div className="shrink-0 p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/90 dark:bg-slate-800/80">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">Edit Student Record</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedStudent.name} • {selectedStudent.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form with Internal Scrollable Body and Sticky Footer */}
            <form onSubmit={handleSaveEdit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Student Email Address</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="student@student.mitvpu.ac.in"
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Academic Program / Course</label>
                    <select
                      value={formData.course}
                      onChange={(e) => handleCourseChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    >
                      {courses.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Department</label>
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-100/80 dark:bg-slate-800/60 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Specialization</label>
                  <select
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                  >
                    {formSpecializations.map((spec, idx) => (
                      <option key={idx} value={spec}>{spec}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Academic Year</label>
                    <select
                      value={formData.academicYear}
                      onChange={(e) => handleYearChange(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    >
                      {formAvailableYears.map(y => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Semester</label>
                    <select
                      value={formData.semester}
                      onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    >
                      {formAvailableSemesters.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Bus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Transport &amp; Stop Allocation
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Assigned University Bus</label>
                      <select
                        value={formData.assignedBus}
                        onChange={(e) => handleBusChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      >
                        {buses.map(b => (
                          <option key={b.id} value={b.id}>{b.id} – {b.routeNumber}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Designated Pickup Stop</label>
                      <select
                        value={formData.pickupStop}
                        onChange={(e) => handleStopChange(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      >
                        {currentBusStops.map(st => (
                          <option key={st.id} value={st.name}>{st.name} ({st.scheduledTime})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Face Recognition Enrollment</label>
                      <select
                        value={formData.biometricStatus}
                        onChange={(e) => setFormData({ ...formData, biometricStatus: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      >
                        <option value="Enrolled">Face Enrolled</option>
                        <option value="Pending">Pending Scan</option>
                        <option value="Not Enrolled">Not Enrolled</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Assigned Seat</label>
                      <input
                        type="text"
                        value={formData.seatNumber}
                        onChange={(e) => setFormData({ ...formData, seatNumber: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors shadow-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Action Footer */}
              <div className="shrink-0 p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 flex items-center justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Updating...' : 'Update Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* VIEW PROFILE MODAL */}
      {showViewModal && selectedStudent && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-hidden">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[calc(100dvh-32px)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="shrink-0 bg-gradient-to-r from-slate-900 to-emerald-950 p-5 sm:p-6 text-white border-b border-emerald-900/40 relative">
              <button
                type="button"
                onClick={() => setShowViewModal(false)}
                className="absolute top-4 right-4 p-1.5 text-slate-300 hover:text-white rounded-lg bg-black/20 hover:bg-black/30 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4">
                <img
                  src={selectedStudent.avatar}
                  alt={selectedStudent.name}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-emerald-400/50 shadow-lg"
                />
                <div>
                  <Badge variant="primary" className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30">
                    {selectedStudent.status} University Student
                  </Badge>
                  <h3 className="text-xl font-bold mt-1 text-white">{selectedStudent.name}</h3>
                  <p className="text-xs font-mono text-emerald-300">{selectedStudent.id}</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-bold">Academic Program</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStudent.course}</span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-slate-400 block text-[10px] uppercase font-bold">Academic Stage</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStudent.academicYear} • {selectedStudent.semester}</span>
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-3 text-slate-700 dark:text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">University Email:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100 font-mono text-xs">{selectedStudent.email || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Department:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedStudent.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Specialization:</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300">{selectedStudent.specialization || 'General Studies'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Assigned Bus:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{selectedStudent.assignedBus} ({selectedStudent.assignedRoute})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Designated Pickup Stop:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedStudent.pickupStop}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Scheduled Morning Pickup:</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{selectedStudent.scheduledTime}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Biometric Face ID Status:</span>
                  <Badge variant={selectedStudent.biometricStatus === 'Enrolled' ? 'success' : 'warning'}>
                    {selectedStudent.biometricStatus}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Parent / Guardian:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedStudent.parentName} ({selectedStudent.parentContact})</span>
                </div>
              </div>
            </div>

            <div className="shrink-0 p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-slate-50/90 dark:bg-slate-900/90">
              <Button variant="secondary" onClick={() => setShowViewModal(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* MANAGE COURSES MODAL (Supports UG, PG, Diploma categorization) */}
      {showCourseModal && createPortal(
        <div className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-hidden">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[calc(100dvh-32px)] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Sticky Header */}
            <div className="shrink-0 p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/90 dark:bg-slate-800/80">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">University Academic Program Catalogue</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Manage Undergraduate (UG), Postgraduate (PG), and Diploma degree programs</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCourseModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              {/* Add Program Form */}
              <form onSubmit={handleAddCourseSubmit} className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-100 dark:border-emerald-800/40 space-y-3">
                <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Add Academic Program
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-0.5">Program Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Master of Business Administration"
                      value={newCourseName}
                      onChange={(e) => setNewCourseName(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-0.5">Category / Level</label>
                    <select
                      value={newCourseLevel}
                      onChange={(e) => {
                        const lvl = e.target.value;
                        setNewCourseLevel(lvl);
                        if (lvl === 'Diploma') setNewCourseDuration(2);
                        else if (lvl === 'PG') setNewCourseDuration(2);
                        else setNewCourseDuration(4);
                      }}
                      className="w-full px-2.5 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none"
                    >
                      <option value="UG">Undergraduate (UG)</option>
                      <option value="PG">Postgraduate (PG)</option>
                      <option value="Diploma">Diploma</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-0.5">Department</label>
                    <select
                      value={newCourseDept}
                      onChange={(e) => setNewCourseDept(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none"
                    >
                      {UNIVERSITY_DEPARTMENTS.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 dark:text-slate-300 mb-0.5">Duration (Years)</label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={newCourseDuration}
                      onChange={(e) => setNewCourseDuration(parseInt(e.target.value) || 4)}
                      className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none"
                    />
                  </div>
                </div>

                <Button type="submit" variant="primary" size="sm" icon={Plus}>
                  Register Academic Program
                </Button>
              </form>

              {/* Course Catalogue List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 px-1">
                  <span>Available Programmes ({courses.length})</span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">Computing • Management • Design • Pharmacy</span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl">
                  {courses.map(course => (
                    <div key={course.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-900 dark:text-white">{course.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{course.department} • {course.durationYears || 4} Years Duration</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            course.level === 'UG'
                              ? 'primary'
                              : course.level === 'PG'
                              ? 'navy'
                              : 'warning'
                          }
                          size="sm"
                        >
                          {course.level}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="shrink-0 p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 flex justify-end">
              <Button variant="secondary" onClick={() => setShowCourseModal(false)}>
                Done
              </Button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

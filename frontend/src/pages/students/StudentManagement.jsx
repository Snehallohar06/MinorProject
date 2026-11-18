import React, { useState } from 'react';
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
  X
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

export function StudentManagement() {
  const {
    students,
    courses,
    buses,
    addStudent,
    updateStudent,
    toggleStudentStatus,
    deleteStudent,
    addCourse,
    deleteCourse
  } = useTransport();

  // Search & 5 Core Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [academicYearFilter, setAcademicYearFilter] = useState('ALL');
  const [semesterFilter, setSemesterFilter] = useState('ALL');
  const [busFilter, setBusFilter] = useState('ALL');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showCourseModal, setShowCourseModal] = useState(false);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState(null);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    name: '',
    id: '',
    course: courses[0]?.name || 'B.Tech Computer Science and Engineering (CSE)',
    department: 'School of Computing',
    specialization: 'Cloud & Distributed Systems',
    academicYear: '1st Year',
    semester: 'Semester 1',
    phone: '',
    parentContact: '',
    parentName: '',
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

  // Filter students based on Search and the 5 filters
  const filteredStudents = students.filter(student => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.pickupStop.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.specialization?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCourse = courseFilter === 'ALL' || student.course === courseFilter;
    const matchesDept = departmentFilter === 'ALL' || student.department === departmentFilter;
    const matchesYear = academicYearFilter === 'ALL' || student.academicYear === academicYearFilter;
    const matchesSemester = semesterFilter === 'ALL' || student.semester === semesterFilter;
    const matchesBus = busFilter === 'ALL' || student.assignedBus === busFilter;

    return matchesSearch && matchesCourse && matchesDept && matchesYear && matchesSemester && matchesBus;
  });

  const handleOpenAdd = () => {
    const defaultCourse = courses[0]?.name || 'B.Tech Computer Science and Engineering (CSE)';
    const autoDept = courses[0]?.department || 'School of Computing';
    const specs = getSpecializationOptions(defaultCourse);

    setFormData({
      name: '',
      id: `MITVPU-${new Date().getFullYear()}-CSE-${Math.floor(100 + Math.random() * 900)}`,
      course: defaultCourse,
      department: autoDept,
      specialization: specs[0] || 'Cloud & Distributed Systems',
      academicYear: '1st Year',
      semester: 'Semester 1',
      phone: '+91 98' + Math.floor(10000000 + Math.random() * 90000000) + ' (Sample)',
      parentContact: '+91 94' + Math.floor(10000000 + Math.random() * 90000000) + ' (Sample)',
      parentName: 'Guardian Contact (Sample)',
      assignedBus: buses[0]?.id || 'BUS-01',
      assignedRoute: buses[0]?.routeNumber || 'Route 01',
      pickupStop: buses[0]?.stops[0]?.name || 'Vimantal Gate',
      scheduledTime: buses[0]?.stops[0]?.scheduledTime || '07:15 AM',
      seatNumber: `Seat ${Math.floor(1 + Math.random() * 30)}A`,
      biometricStatus: 'Enrolled',
      status: 'Active',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (student) => {
    setSelectedStudent(student);
    setFormData({ ...student });
    setShowEditModal(true);
  };

  const handleOpenView = (student) => {
    setSelectedStudent(student);
    setShowViewModal(true);
  };

  const handleSaveAdd = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.id) {
      alert('Please fill in required fields: Full Name and University Student ID.');
      return;
    }
    addStudent(formData);
    setShowAddModal(false);
    showNotification(`Student ${formData.name} successfully registered.`);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    updateStudent(selectedStudent.id, formData);
    setShowEditModal(false);
    showNotification(`Student ${formData.name} updated successfully.`);
  };

  const handleAddCourseSubmit = (e) => {
    e.preventDefault();
    if (!newCourseName.trim()) return;

    addCourse({
      name: newCourseName.trim(),
      level: newCourseLevel,
      department: newCourseDept,
      durationYears: parseInt(newCourseDuration) || (newCourseLevel === 'UG' ? 4 : 2)
    });

    setNewCourseName('');
    showNotification(`Academic program "${newCourseName}" added to university catalogue.`);
  };

  const showNotification = (msg) => {
    setFeedbackMessage(msg);
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  const currentBusStops = buses.find(b => b.id === formData.assignedBus)?.stops || [];
  const formAvailableYears = getAvailableYears(formData.course);
  const formAvailableSemesters = getAvailableSemesters(formData.course, formData.academicYear);
  const formSpecializations = getSpecializationOptions(formData.course);

  // Get distinct departments from courses for filter
  const departmentsList = Array.from(new Set(courses.map(c => c.department)));

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
              MIT Vishwaprayag University
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1">
            University Student Directory & Transport Allocation
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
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

      {/* 5-Field Multi Filter and Search Bar */}
      <Card className="p-4 sm:p-5">
        <div className="space-y-3">
          {/* Top row: Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name, university ID, pickup stop, or specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* Bottom row: The 5 Required Working Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 pt-1">
            {/* 1. Academic Program / Course Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Academic Program
              </label>
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="w-full py-1.5 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="ALL">All Academic Programs</option>
                {courses.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* 2. Department Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Department
              </label>
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full py-1.5 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="ALL">All Departments</option>
                {departmentsList.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* 3. Academic Year Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Academic Year
              </label>
              <select
                value={academicYearFilter}
                onChange={(e) => setAcademicYearFilter(e.target.value)}
                className="w-full py-1.5 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="ALL">All Academic Years</option>
                {ALL_ACADEMIC_YEARS.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            {/* 4. Semester Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Semester
              </label>
              <select
                value={semesterFilter}
                onChange={(e) => setSemesterFilter(e.target.value)}
                className="w-full py-1.5 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="ALL">All Semesters</option>
                {ALL_SEMESTERS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* 5. Assigned Bus Filter */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Assigned Bus
              </label>
              <select
                value={busFilter}
                onChange={(e) => setBusFilter(e.target.value)}
                className="w-full py-1.5 px-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <option value="ALL">All University Buses</option>
                {buses.map(b => (
                  <option key={b.id} value={b.id}>{b.id} – {b.routeNumber}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Students Data Table */}
      <Card className="overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
              University Enrolled Students (Sample Records)
            </h3>
            <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-medium">
              {filteredStudents.length} of {students.length}
            </span>
          </div>

          {(courseFilter !== 'ALL' || departmentFilter !== 'ALL' || academicYearFilter !== 'ALL' || semesterFilter !== 'ALL' || busFilter !== 'ALL' || searchTerm) && (
            <button
              onClick={() => {
                setCourseFilter('ALL');
                setDepartmentFilter('ALL');
                setAcademicYearFilter('ALL');
                setSemesterFilter('ALL');
                setBusFilter('ALL');
                setSearchTerm('');
              }}
              className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-semibold"
            >
              Reset All Filters
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">University Student</th>
                <th className="py-3 px-4">Program & Department</th>
                <th className="py-3 px-4">Year & Semester</th>
                <th className="py-3 px-4">Bus & Stop</th>
                <th className="py-3 px-4">Biometric Status</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-slate-400 dark:text-slate-500 text-sm">
                    No university students match the selected filter combination.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    {/* Student Info */}
                    <td className="py-3 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={student.avatar}
                          alt={student.name}
                          className="w-9 h-9 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            {student.name}
                          </div>
                          <div className="text-[11px] font-mono text-blue-600 dark:text-blue-400 font-semibold">
                            {student.id}
                          </div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500">{student.phone}</div>
                        </div>
                      </div>
                    </td>

                    {/* Program & Department */}
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{student.course}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">{student.department}</div>
                      {student.specialization && (
                        <div className="text-[10px] text-blue-600 dark:text-blue-400 font-mono mt-0.5">
                          {student.specialization}
                        </div>
                      )}
                    </td>

                    {/* Year & Semester */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-800 dark:text-slate-200">{student.academicYear}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{student.semester}</div>
                    </td>

                    {/* Bus & Stop */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                        <Bus className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span>{student.assignedBus}</span>
                        <span className="text-[11px] text-slate-400 dark:text-slate-500 font-normal">({student.assignedRoute})</span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{student.pickupStop}</div>
                      <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500">{student.scheduledTime}</div>
                    </td>

                    {/* Biometric Status */}
                    <td className="py-3 px-4">
                      {student.biometricStatus === 'Enrolled' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          Face Enrolled
                        </span>
                      ) : student.biometricStatus === 'Pending' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          Pending Face ID
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-800">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                          Not Enrolled
                        </span>
                      )}
                    </td>

                    {/* Active/Inactive Status */}
                    <td className="py-3 px-4">
                      <button
                        onClick={() => toggleStudentStatus(student.id)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                          student.status === 'Active'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                        }`}
                        title="Click to toggle status"
                      >
                        {student.status}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenView(student)}
                          className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="View Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(student)}
                          className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                          title="Edit Student"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Remove ${student.name} from university directory?`)) {
                              deleteStudent(student.id);
                              showNotification(`Student removed.`);
                            }
                          }}
                          className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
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
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Register University Student</h3>
                <p className="text-xs text-slate-500">Add student to MIT Vishwaprayag University transport roll</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdd} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Personal & ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    placeholder="e.g. Aryan Kulkarni"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">University Student ID *</label>
                  <input
                    type="text"
                    required
                    value={formData.id}
                    onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    placeholder="MITVPU-2026-CSE-001"
                  />
                </div>
              </div>

              {/* Program & Department (Auto-populated from course) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Academic Program / Course *
                  </label>
                  <select
                    value={formData.course}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Department (Auto-populated / Editable)
                  </label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>

              {/* Specialization (Relevant to selected program) */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Program Specialization (Relevant to {formData.course.split('–')[0]})
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm bg-white"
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
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* Year & Semester (Dynamically constrained by program duration) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Academic Year ({formAvailableYears.length} Years Program)
                  </label>
                  <select
                    value={formData.academicYear}
                    onChange={(e) => handleYearChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm bg-white"
                  >
                    {formAvailableYears.map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Semester
                  </label>
                  <select
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm bg-white"
                  >
                    {formAvailableSemesters.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Contacts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Student Mobile Number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm"
                    placeholder="+91 98..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Parent / Guardian Contact</label>
                  <input
                    type="text"
                    value={formData.parentContact}
                    onChange={(e) => setFormData({ ...formData, parentContact: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm"
                    placeholder="+91 94..."
                  />
                </div>
              </div>

              {/* Transport Assignment */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Bus className="w-4 h-4 text-blue-600" /> University Transport Allocation
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned University Bus</label>
                    <select
                      value={formData.assignedBus}
                      onChange={(e) => handleBusChange(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm"
                    >
                      {buses.map(b => (
                        <option key={b.id} value={b.id}>{b.id} – {b.routeNumber}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Designated Pickup Stop</label>
                    <select
                      value={formData.pickupStop}
                      onChange={(e) => handleStopChange(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm"
                    >
                      {currentBusStops.map(st => (
                        <option key={st.id} value={st.name}>{st.name} ({st.scheduledTime})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Scheduled Morning Pickup Time</label>
                    <input
                      type="text"
                      value={formData.scheduledTime}
                      readOnly
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-mono text-slate-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Face Recognition Enrollment</label>
                    <select
                      value={formData.biometricStatus}
                      onChange={(e) => setFormData({ ...formData, biometricStatus: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm"
                    >
                      <option value="Enrolled">Face Enrolled</option>
                      <option value="Pending">Pending Scan</option>
                      <option value="Not Enrolled">Not Enrolled</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <Button type="button" variant="secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Save University Student
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT STUDENT MODAL */}
      {showEditModal && selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Edit Student Record</h3>
                <p className="text-xs text-slate-500">{selectedStudent.name} • {selectedStudent.id}</p>
              </div>
              <button onClick={() => setShowEditModal(false)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Program / Course</label>
                  <select
                    value={formData.course}
                    onChange={(e) => handleCourseChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm bg-white"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Specialization</label>
                  <select
                    value={formData.specialization}
                    onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm bg-white"
                  >
                    {formSpecializations.map((spec, idx) => (
                      <option key={idx} value={spec}>{spec}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
                  <select
                    value={formData.academicYear}
                    onChange={(e) => handleYearChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm bg-white"
                  >
                    {formAvailableYears.map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
                  <select
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm bg-white"
                  >
                    {formAvailableSemesters.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Transport & Stop Allocation</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned University Bus</label>
                    <select
                      value={formData.assignedBus}
                      onChange={(e) => handleBusChange(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm"
                    >
                      {buses.map(b => (
                        <option key={b.id} value={b.id}>{b.id} – {b.routeNumber}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Designated Pickup Stop</label>
                    <select
                      value={formData.pickupStop}
                      onChange={(e) => handleStopChange(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm"
                    >
                      {currentBusStops.map(st => (
                        <option key={st.id} value={st.name}>{st.name} ({st.scheduledTime})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Face Recognition Enrollment</label>
                    <select
                      value={formData.biometricStatus}
                      onChange={(e) => setFormData({ ...formData, biometricStatus: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm"
                    >
                      <option value="Enrolled">Face Enrolled</option>
                      <option value="Pending">Pending Scan</option>
                      <option value="Not Enrolled">Not Enrolled</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Seat</label>
                    <input
                      type="text"
                      value={formData.seatNumber}
                      onChange={(e) => setFormData({ ...formData, seatNumber: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <Button type="button" variant="secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary">
                  Update Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW PROFILE MODAL */}
      {showViewModal && selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-gradient-to-r from-[#0B132B] to-blue-900 dark:from-slate-900 dark:to-blue-950 p-6 text-white border-b border-blue-900/40 relative">
              <button
                onClick={() => setShowViewModal(false)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-white rounded-lg bg-black/20"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-4">
                <img
                  src={selectedStudent.avatar}
                  alt={selectedStudent.name}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-400/50 shadow-lg"
                />
                <div>
                  <Badge variant="primary" className="bg-blue-500/20 text-blue-200 border-blue-400/30">
                    {selectedStudent.status} University Student
                  </Badge>
                  <h3 className="text-xl font-bold mt-1 text-white">{selectedStudent.name}</h3>
                  <p className="text-xs font-mono text-blue-300">{selectedStudent.id}</p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-100 dark:border-slate-700">
                <div>
                  <span className="text-slate-400 dark:text-slate-400 block text-[10px] uppercase font-bold">Academic Program</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudent.course}</span>
                </div>
                <div>
                  <span className="text-slate-400 dark:text-slate-400 block text-[10px] uppercase font-bold">Academic Stage</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudent.academicYear} • {selectedStudent.semester}</span>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-slate-700 dark:text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Department:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{selectedStudent.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Specialization:</span>
                  <span className="font-medium text-blue-700 dark:text-blue-400">{selectedStudent.specialization || 'General Studies'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Assigned Bus:</span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">{selectedStudent.assignedBus} ({selectedStudent.assignedRoute})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Designated Pickup Stop:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{selectedStudent.pickupStop}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Scheduled Morning Pickup:</span>
                  <span className="font-mono font-medium text-slate-700 dark:text-slate-300">{selectedStudent.scheduledTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Biometric Face ID Status:</span>
                  <Badge variant={selectedStudent.biometricStatus === 'Enrolled' ? 'success' : 'warning'}>
                    {selectedStudent.biometricStatus}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Parent / Guardian:</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{selectedStudent.parentName} ({selectedStudent.parentContact})</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <Button variant="secondary" onClick={() => setShowViewModal(false)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MANAGE COURSES MODAL (Supports UG, PG, Diploma categorization) */}
      {showCourseModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-bold text-slate-900 text-lg">University Academic Program Catalogue</h3>
                <p className="text-xs text-slate-500">Manage Undergraduate (UG), Postgraduate (PG), and Diploma degree programs</p>
              </div>
              <button onClick={() => setShowCourseModal(false)} className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Add Program Form */}
              <form onSubmit={handleAddCourseSubmit} className="p-4 bg-blue-50/60 rounded-xl border border-blue-100 space-y-3">
                <h4 className="text-xs font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-blue-600" /> Add Academic Program
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Program Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Master of Business Administration"
                      value={newCourseName}
                      onChange={(e) => setNewCourseName(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Category / Level</label>
                    <select
                      value={newCourseLevel}
                      onChange={(e) => {
                        const lvl = e.target.value;
                        setNewCourseLevel(lvl);
                        if (lvl === 'Diploma') setNewCourseDuration(2);
                        else if (lvl === 'PG') setNewCourseDuration(2);
                        else setNewCourseDuration(4);
                      }}
                      className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    >
                      <option value="UG">Undergraduate (UG)</option>
                      <option value="PG">Postgraduate (PG)</option>
                      <option value="Diploma">Diploma</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Department</label>
                    <select
                      value={newCourseDept}
                      onChange={(e) => setNewCourseDept(e.target.value)}
                      className="w-full px-2 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    >
                      {UNIVERSITY_DEPARTMENTS.map(dept => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-0.5">Duration (Years)</label>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={newCourseDuration}
                      onChange={(e) => setNewCourseDuration(parseInt(e.target.value) || 4)}
                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <Button type="submit" variant="primary" size="sm" icon={Plus}>
                  Register Academic Program
                </Button>
              </form>

              {/* Course Catalogue List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 px-1">
                  <span>Available Programmes ({courses.length})</span>
                  <span className="text-[11px] text-slate-400">Computing • Management • Design • Pharmacy</span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                  {courses.map(course => (
                    <div key={course.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50 transition-colors">
                      <div className="space-y-0.5">
                        <p className="font-bold text-slate-900">{course.name}</p>
                        <p className="text-[11px] text-slate-500">{course.department} • {course.durationYears || 4} Years Duration</p>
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

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <Button variant="secondary" onClick={() => setShowCourseModal(false)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

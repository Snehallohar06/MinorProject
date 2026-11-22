import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  INITIAL_STUDENTS,
  INITIAL_BUSES,
  INITIAL_COURSES,
  INITIAL_BOARDING_RECORDS
} from '../data/mockData';

const TransportContext = createContext();

export function TransportProvider({ children }) {
  // Courses State - Uses audited course catalogue (versioned to v3)
  const [courses, setCourses] = useState(() => {
    const saved = localStorage.getItem('visiontrack_courses_v3');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const parsedNames = new Set(parsed.map(c => c.name));
        const missing = INITIAL_COURSES.filter(c => !parsedNames.has(c.name));
        return [...parsed, ...missing];
      } catch (e) {
        return INITIAL_COURSES;
      }
    }
    return INITIAL_COURSES;
  });

  // Students State (versioned to v3)
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem('visiontrack_students_v3');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const parsedIds = new Set(parsed.map(s => s.id));
        const missing = INITIAL_STUDENTS.filter(s => !parsedIds.has(s.id));
        return [...parsed, ...missing];
      } catch (e) {
        return INITIAL_STUDENTS;
      }
    }
    return INITIAL_STUDENTS;
  });

  // Buses & Routes State
  const [buses, setBuses] = useState(() => {
    const saved = localStorage.getItem('visiontrack_buses_v3');
    return saved ? JSON.parse(saved) : INITIAL_BUSES;
  });

  // Boarding & Departure Records State
  const [boardingRecords, setBoardingRecords] = useState(() => {
    const saved = localStorage.getItem('visiontrack_records_v3');
    return saved ? JSON.parse(saved) : INITIAL_BOARDING_RECORDS;
  });

  // Save to LocalStorage with versioned keys
  useEffect(() => {
    localStorage.setItem('visiontrack_students_v3', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('visiontrack_courses_v3', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('visiontrack_buses_v3', JSON.stringify(buses));
  }, [buses]);

  useEffect(() => {
    localStorage.setItem('visiontrack_records_v3', JSON.stringify(boardingRecords));
  }, [boardingRecords]);

  // Student Actions (synced to backend MongoDB so new students get bcrypt-hashed pass123)
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

  const addStudent = async (studentData) => {
    const newStudentPayload = {
      ...studentData,
      id: studentData.id || `MITVPU-${new Date().getFullYear()}-${studentData.course.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      avatar: studentData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      status: studentData.status || 'Active',
      currentTripStatus: 'Pending',
      lastBoardingTime: '—',
      lastDepartureTime: '—',
    };

    const token = localStorage.getItem('visiontrack_token');
    let savedStudent = newStudentPayload;

    if (token) {
      const response = await fetch(`${API_BASE}/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        credentials: 'include',
        body: JSON.stringify(newStudentPayload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Failed to register student on backend.');
      }
      if (result.data?.student) {
        savedStudent = result.data.student;
      }
    }

    setStudents(prev => [savedStudent, ...prev]);
    return savedStudent;
  };

  const updateStudent = async (id, updatedFields) => {
    const safeFields = { ...updatedFields };
    delete safeFields.password;

    const token = localStorage.getItem('visiontrack_token');
    if (token) {
      try {
        await fetch(`${API_BASE}/students/${encodeURIComponent(id)}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          credentials: 'include',
          body: JSON.stringify(safeFields)
        });
      } catch {
        // Keep local UI state responsive if backend is temporarily unreachable
      }
    }

    setStudents(prev =>
      prev.map(s => (s.id === id ? { ...s, ...safeFields } : s))
    );
  };

  const toggleStudentStatus = (id) => {
    setStudents(prev =>
      prev.map(s =>
        s.id === id ? { ...s, status: s.status === 'Active' ? 'Inactive' : 'Active' } : s
      )
    );
  };

  const deleteStudent = (id) => {
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  // Course Actions
  const addCourse = (courseData) => {
    const newCourse = {
      ...courseData,
      id: courseData.id || courseData.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      level: courseData.level || 'UG',
      department: courseData.department || 'School of Computing',
      durationYears: courseData.durationYears || (courseData.level === 'UG' ? 4 : 2)
    };
    setCourses(prev => [...prev, newCourse]);
    return newCourse;
  };

  const deleteCourse = (id) => {
    setCourses(prev => prev.filter(c => c.id !== id));
  };

  // Bus Actions
  const addBus = (busData) => {
    const newBus = {
      ...busData,
      id: busData.id || `BUS-0${buses.length + 1}`,
      stops: busData.stops || [],
      currentOccupancy: 0,
      status: 'Parked',
      speed: 0,
      fuelLevel: 100,
    };
    setBuses(prev => [...prev, newBus]);
    return newBus;
  };

  const updateBus = (busId, updatedFields) => {
    setBuses(prev =>
      prev.map(b => (b.id === busId ? { ...b, ...updatedFields } : b))
    );
  };

  const updateBusStop = (busId, stopId, updatedFields) => {
    setBuses(prev =>
      prev.map(b => {
        if (b.id !== busId) return b;
        const newStops = b.stops.map(st => (st.id === stopId ? { ...st, ...updatedFields } : st));
        return { ...b, stops: newStops };
      })
    );
  };

  // Boarding & Departure Operations
  const activeTripDate = new Date().toISOString().slice(0, 10);

  const recordBoarding = ({ studentId, busId, stopName, method = 'Prototype Identification', confidence = '99.2% (Demo)' }) => {
    const student = students.find(s => s.id === studentId);
    if (!student) {
      return { success: false, message: 'Student ID not found in university directory.' };
    }

    if (student.status !== 'Active') {
      return { success: false, message: 'Cannot record boarding: Student profile is currently Inactive.' };
    }

    // Check duplicate boarding for current active trip
    const alreadyBoarded = boardingRecords.some(
      r => r.studentId === studentId && r.date === activeTripDate && r.eventType === 'Boarding'
    );

    if (alreadyBoarded && student.currentTripStatus === 'Boarded') {
      return {
        success: false,
        message: `Duplicate boarding prevented: ${student.name} is already recorded as boarded on today's trip (Demo).`
      };
    }

    const targetBus = buses.find(b => b.id === busId) || buses[0];
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const newRecord = {
      id: `REC-${Date.now().toString().slice(-6)}`,
      studentId: student.id,
      studentName: student.name,
      course: student.course,
      busId: targetBus.id,
      routeNumber: targetBus.routeNumber,
      stopName: stopName || student.pickupStop || targetBus.stops[0]?.name || 'Campus Stop',
      eventType: 'Boarding',
      method,
      confidence,
      timestamp: timeNow,
      date: activeTripDate,
      verified: true,
      tripId: `TRIP-${activeTripDate}-${targetBus.id}`
    };

    setBoardingRecords(prev => [newRecord, ...prev]);

    // Update student transit status
    setStudents(prev =>
      prev.map(s =>
        s.id === studentId
          ? { ...s, currentTripStatus: 'Boarded', lastBoardingTime: timeNow }
          : s
      )
    );

    // Update bus occupancy
    setBuses(prev =>
      prev.map(b =>
        b.id === targetBus.id
          ? { ...b, currentOccupancy: Math.min(b.capacity, b.currentOccupancy + 1) }
          : b
      )
    );

    return {
      success: true,
      message: `Sample boarding recorded for ${student.name} via ${method}.`,
      record: newRecord
    };
  };

  const recordDeparture = ({ studentId, busId, stopName, method = 'Prototype Identification' }) => {
    const student = students.find(s => s.id === studentId);
    if (!student) {
      return { success: false, message: 'Student ID not found.' };
    }

    const targetBus = buses.find(b => b.id === busId) || buses[0];
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const newRecord = {
      id: `REC-${Date.now().toString().slice(-6)}`,
      studentId: student.id,
      studentName: student.name,
      course: student.course,
      busId: targetBus.id,
      routeNumber: targetBus.routeNumber,
      stopName: stopName || 'MIT-VPU Campus',
      eventType: 'Departure',
      method,
      confidence: '99.5% (Demo)',
      timestamp: timeNow,
      date: activeTripDate,
      verified: true,
      tripId: `TRIP-${activeTripDate}-${targetBus.id}`
    };

    setBoardingRecords(prev => [newRecord, ...prev]);

    // Update student transit status
    setStudents(prev =>
      prev.map(s =>
        s.id === studentId
          ? { ...s, currentTripStatus: 'Departed', lastDepartureTime: timeNow }
          : s
      )
    );

    // Decrement bus occupancy if greater than 0
    setBuses(prev =>
      prev.map(b =>
        b.id === targetBus.id
          ? { ...b, currentOccupancy: Math.max(0, b.currentOccupancy - 1) }
          : b
      )
    );

    return {
      success: true,
      message: `Sample campus drop-off recorded for ${student.name}.`,
      record: newRecord
    };
  };

  return (
    <TransportContext.Provider
      value={{
        students,
        courses,
        buses,
        boardingRecords,
        addStudent,
        updateStudent,
        toggleStudentStatus,
        deleteStudent,
        addCourse,
        deleteCourse,
        addBus,
        updateBus,
        updateBusStop,
        recordBoarding,
        recordDeparture,
      }}
    >
      {children}
    </TransportContext.Provider>
  );
}

export function useTransport() {
  const context = useContext(TransportContext);
  if (!context) {
    throw new Error('useTransport must be used within a TransportProvider');
  }
  return context;
}

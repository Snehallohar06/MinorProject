import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const TransportContext = createContext();

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('visiontrack_token');

const apiRequest = async (path, { method = 'GET', body } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    const message =
      data.message ||
      (Array.isArray(data.errors) && data.errors.join(', ')) ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data;
};

export function TransportProvider({ children }) {
  // Data states
  const [students, setStudents] = useState([]);
  const [buses, setBuses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [boardingRecords, setBoardingRecords] = useState([]);

  // Loading states
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingBuses, setLoadingBuses] = useState(true);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(true);

  // Error states
  const [studentError, setStudentError] = useState(null);
  const [busError, setBusError] = useState(null);
  const [courseError, setCourseError] = useState(null);
  const [recordError, setRecordError] = useState(null);

  // Fetch helpers
  const fetchStudents = useCallback(async () => {
    setLoadingStudents(true);
    setStudentError(null);
    try {
      const res = await apiRequest('/students');
      setStudents(res.data?.students || res.data || []);
    } catch (err) {
      setStudentError(err.message);
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  const fetchBuses = useCallback(async () => {
    setLoadingBuses(true);
    setBusError(null);
    try {
      const res = await apiRequest('/buses');
      setBuses(res.data?.buses || res.data || []);
    } catch (err) {
      setBusError(err.message);
    } finally {
      setLoadingBuses(false);
    }
  }, []);

  const fetchCourses = useCallback(async () => {
    setLoadingCourses(true);
    setCourseError(null);
    try {
      const res = await apiRequest('/courses');
      setCourses(res.data?.courses || res.data || []);
    } catch (err) {
      setCourseError(err.message);
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  const fetchBoardingRecords = useCallback(async () => {
    setLoadingRecords(true);
    setRecordError(null);
    try {
      const res = await apiRequest('/boarding-records');
      setBoardingRecords(res.data?.records || res.data || []);
    } catch (err) {
      setRecordError(err.message);
    } finally {
      setLoadingRecords(false);
    }
  }, []);

  // Initial data load — refetch when token changes
  useEffect(() => {
    const token = getToken();
    if (!token) return;

    fetchStudents();
    fetchBuses();
    fetchCourses();
    fetchBoardingRecords();
  }, [fetchStudents, fetchBuses, fetchCourses, fetchBoardingRecords]);

  // ── Student mutations ──

  const addStudent = async (studentData) => {
    const result = await apiRequest('/students', {
      method: 'POST',
      body: studentData
    });
    const saved = result.data?.student || result.data;
    setStudents(prev => [saved, ...prev]);
    return saved;
  };

  const updateStudent = async (id, updatedFields) => {
    const safeFields = { ...updatedFields };
    delete safeFields.password;

    const result = await apiRequest(`/students/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: safeFields
    });
    const updated = result.data?.student || result.data;
    setStudents(prev =>
      prev.map(s => (s.id === id ? { ...s, ...updated } : s))
    );
    return updated;
  };

  const toggleStudentStatus = async (id) => {
    const student = students.find(s => s.id === id);
    if (!student) return;
    const newStatus = student.status === 'Active' ? 'Inactive' : 'Active';
    await updateStudent(id, { status: newStatus });
  };

  const deleteStudent = async (id) => {
    await apiRequest(`/students/${encodeURIComponent(id)}`, { method: 'DELETE' });
    setStudents(prev => prev.filter(s => s.id !== id));
  };

  // ── Course mutations ──

  const addCourse = async (courseData) => {
    const result = await apiRequest('/courses', {
      method: 'POST',
      body: courseData
    });
    const saved = result.data?.course || result.data;
    setCourses(prev => [...prev, saved]);
    return saved;
  };

  const deleteCourse = async (id) => {
    await apiRequest(`/courses/${encodeURIComponent(id)}`, { method: 'DELETE' });
    setCourses(prev => prev.filter(c => c.id !== id && c._id !== id));
  };

  // ── Bus mutations ──

  const addBus = async (busData) => {
    const result = await apiRequest('/buses', {
      method: 'POST',
      body: busData
    });
    const saved = result.data?.bus || result.data;
    setBuses(prev => [...prev, saved]);
    return saved;
  };

  const updateBus = async (busId, updatedFields) => {
    const result = await apiRequest(`/buses/${encodeURIComponent(busId)}`, {
      method: 'PUT',
      body: updatedFields
    });
    const updated = result.data?.bus || result.data;
    setBuses(prev =>
      prev.map(b => (b.id === busId || b._id === busId ? { ...b, ...updated } : b))
    );
    return updated;
  };

  const updateBusStop = (busId, stopId, updatedFields) => {
    setBuses(prev =>
      prev.map(b => {
        if (b.id !== busId && b._id !== busId) return b;
        const newStops = (b.stops || []).map(st =>
          st.id === stopId ? { ...st, ...updatedFields } : st
        );
        return { ...b, stops: newStops };
      })
    );
  };

  // ── Boarding & Departure ──

  const recordBoarding = async (payload) => {
    const result = await apiRequest('/boarding', {
      method: 'POST',
      body: payload
    });
    const record = result.data?.record || result.data;
    if (record) {
      setBoardingRecords(prev => [record, ...prev]);
    }
    return {
      success: true,
      message: result.message || 'Boarding recorded successfully.',
      record
    };
  };

  const recordDeparture = async (payload) => {
    const result = await apiRequest('/departure', {
      method: 'POST',
      body: payload
    });
    const record = result.data?.record || result.data;
    if (record) {
      setBoardingRecords(prev => [record, ...prev]);
    }
    return {
      success: true,
      message: result.message || 'Departure recorded successfully.',
      record
    };
  };

  return (
    <TransportContext.Provider
      value={{
        students,
        courses,
        buses,
        boardingRecords,
        loadingStudents,
        loadingBuses,
        loadingCourses,
        loadingRecords,
        studentError,
        busError,
        courseError,
        recordError,
        fetchStudents,
        fetchBuses,
        fetchBoardingRecords,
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

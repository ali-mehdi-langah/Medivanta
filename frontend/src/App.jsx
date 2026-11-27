import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import DoctorDashboard from './pages/DoctorDashboard'
import PatientDashboard from './pages/PatientDashboard'
import Patients from './pages/Patients'
import Doctors from './pages/Doctors'
import Appointments from './pages/Appointments'
import DoctorRequests from './pages/DoctorRequests'

// Check user's login and role
function ProtectedRoute({ allowedRoles, children }) {
  const storedUser =
    localStorage.getItem('medivanta_user') ||
    sessionStorage.getItem('medivanta_user')

  const token =
    localStorage.getItem('medivanta_token') ||
    sessionStorage.getItem('medivanta_token')

  if (!storedUser || !token) {
    return <Navigate to="/login" replace />
  }

  let user

  try {
    user = JSON.parse(storedUser)
  } catch {
    return <Navigate to="/login" replace />
  }

  const role = user.role?.toLowerCase()

  if (!allowedRoles.includes(role)) {
    if (role === 'patient') {
      return <Navigate to="/patient/dashboard" replace />
    }

    if (role === 'doctor') {
      return <Navigate to="/doctor/dashboard" replace />
    }

    if (role === 'staff' || role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />
    }

    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Admin / Staff Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['admin', 'staff']}>
            <Dashboard />
          </ProtectedRoute>
        } />

        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['admin', 'staff']}>
            <Dashboard />
          </ProtectedRoute>
        } />

        <Route path="/patients" element={
          <ProtectedRoute allowedRoles={['admin', 'staff']}>
            <Patients />
          </ProtectedRoute>
        } />

        <Route path="/doctors" element={
          <ProtectedRoute allowedRoles={['admin', 'staff']}>
            <Doctors />
          </ProtectedRoute>
        } />
        <Route path="/doctor-requests" element={
         <ProtectedRoute allowedRoles={['admin', 'staff']}>
          <DoctorRequests />
        </ProtectedRoute>
} />

        <Route path="/appointments" element={
          <ProtectedRoute allowedRoles={['admin', 'staff']}>
            <Appointments />
          </ProtectedRoute>
        } />

        {/* Doctor Route */}
        <Route path="/doctor/dashboard" element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <DoctorDashboard />
          </ProtectedRoute>
        } />

        {/* Patient Route */}
        <Route path="/patient/dashboard" element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PatientDashboard />
          </ProtectedRoute>
        } />

        {/* Authentication Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Default Navigation */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App
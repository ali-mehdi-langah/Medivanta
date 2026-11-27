import React, { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Users,
  UserCheck,
  CalendarDays,
  PlusCircle,
  CalendarPlus,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import RecentAppointments from '../components/RecentAppointments'
import PatientOverviewChart from '../components/PatientOverviewChart'
import AppointmentStatsChart from '../components/AppointmentStatsChart'
import HospitalQuickStats from '../components/HospitalQuickStats'
import { fetchPatients, fetchDoctors, fetchAppointments } from '../services/api'

export default function Dashboard() {
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // State for fetched data
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])

  // State for loading and errors
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  // Fetch data from backend
  const loadDashboardData = useCallback(async () => {
    setIsLoading(true)
    setApiError(null)

    try {
      // Execute all 3 backend API calls
      const [patientsRes, doctorsRes, appointmentsRes] = await Promise.all([
        fetchPatients(),
        fetchDoctors(),
        fetchAppointments(),
      ])

      setPatients(Array.isArray(patientsRes) ? patientsRes : [])
      setDoctors(Array.isArray(doctorsRes) ? doctorsRes : [])
      setAppointments(Array.isArray(appointmentsRes) ? appointmentsRes : [])
      setLastUpdated(new Date().toLocaleTimeString())
    } catch (err) {
      console.warn('Backend API connection note:', err.message)
      setApiError(err.message || 'Unable to connect to Express backend')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboardData()
  }, [loadDashboardData])

  // Filter appointments based on user search term
  const filteredAppointments = appointments.filter((app) => {
    if (!searchTerm.trim()) return true
    const term = searchTerm.toLowerCase()
    const patientName = (app.patient_name || '').toLowerCase()
    const doctorName = (app.doctor_name || '').toLowerCase()
    const status = (app.status || '').toLowerCase()
    return (
      patientName.includes(term) ||
      doctorName.includes(term) ||
      status.includes(term)
    )
  })

  // Quick action alerts
const handleQuickAction = (actionName) => {
  if (actionName === 'New Appointment') {
    navigate('/appointments', { state: { openNewAppointment: true } })
  }
}
  return (
    <div className="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-800">
      {/* Reusable Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          
          {/* 1. Welcome Section & Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Dashboard
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Sparkles className="w-3 h-3 text-emerald-500" />
                  Live Portal
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500 font-normal">
                Welcome to <strong className="text-teal-700 font-semibold">Medivanta</strong>. Here's what's happening today across clinical departments.
              </p>
            </div>

            {/* Quick Action Buttons matching reference */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => handleQuickAction('New Appointment')}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold shadow-xs transition active:scale-[0.99]"
              >
                <CalendarPlus className="w-4 h-4 text-teal-600" />
                <span>New Appointment</span>
              </button>

              <Link
                to="/patients"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-teal-700/20 transition active:scale-[0.99]"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Register Patient</span>
              </Link>
            </div>
          </div>

          {/* Backend Connection Notification (if server is offline or loading) */}
          {apiError && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <span className="font-bold">Backend Server Notice:</span> Unable to reach Express API at <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">http://localhost:5000</code>.
                  <p className="text-amber-700 text-xs mt-0.5">Please ensure your backend server (<code className="font-mono">node server.js</code>) is running in the backend directory.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={loadDashboardData}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold text-xs transition shrink-0"
              >
                Reconnect
              </button>
            </div>
          )}

          {/* 2. Statistics Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <StatCard
              title="Total Patients"
              value={patients.length}
              icon={Users}
              subtitle="Registered patient records"
              color="teal"
              isLoading={isLoading}
            />

            <StatCard
              title="Total Doctors"
              value={doctors.length}
              icon={UserCheck}
              subtitle="Doctors registered in the system"
              color="emerald"
              isLoading={isLoading}
            />

            <StatCard
              title="Total Appointments"
              value={appointments.length}
              icon={CalendarDays}
              subtitle="All recorded appointments"
              color="sky"
              isLoading={isLoading}
            />
          </div>

          {/* 3. Middle Section: Patient Overview & Appointment Distribution Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 xl:col-span-8">
              <PatientOverviewChart
                totalPatients={patients.length}
                appointments={appointments}
                    />
            </div>
            <div className="lg:col-span-5 xl:col-span-4">
              <AppointmentStatsChart appointments={appointments} />
            </div>
          </div>

          {/* 4. Lower Section: Recent Appointments & Hospital Status */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <RecentAppointments
                appointments={filteredAppointments}
                isLoading={isLoading}
                error={apiError}
                onRetry={loadDashboardData}
              />
            </div>
            <div className="lg:col-span-4">
              <HospitalQuickStats doctorsCount={doctors.length} />
            </div>
          </div>

          {/* Footer note */}
          <div className="pt-4 pb-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
            <p>Medivanta Hospital Management System &copy; 2026. All medical records encrypted.</p>
            {lastUpdated && (
              <span className="flex items-center gap-1.5 text-slate-500">
                <Clock className="w-3.5 h-3.5 text-teal-600" />
                Last synchronized with database at {lastUpdated}
              </span>
            )}
          </div>

        </main>
      </div>
    </div>
  )
}

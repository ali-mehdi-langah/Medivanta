import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Calendar,  
  CalendarDays,
  CalendarPlus,
  Search,
  Filter,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Edit2,
  Trash2,
  Clock,
  User,
  Stethoscope,
  X,
  CalendarCheck,
  CalendarClock,
  CalendarX,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import AppointmentModal from '../components/AppointmentModal'
import DeleteAppointmentModal from '../components/DeleteAppointmentModal'

import {
  fetchAppointments,
  fetchPatients,
  fetchDoctors,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from '../services/api'

export default function Appointments() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)

  const [toast, setToast] = useState(null)
  

  // Toast notification
  const showToast = (type, message) => {
    setToast({ type, message })

    setTimeout(() => {
      setToast(null)
    }, 4000)
  }

  // Load appointments, patients and doctors
  const loadData = useCallback(async () => {
    setIsLoading(true)
    setApiError(null)

    try {
      const [appointmentData, patientData, doctorData] =
        await Promise.all([
          fetchAppointments(),
          fetchPatients(),
          fetchDoctors(),
        ])

      setAppointments(
        Array.isArray(appointmentData) ? appointmentData : []
      )

      setPatients(
        Array.isArray(patientData) ? patientData : []
      )

      setDoctors(
        Array.isArray(doctorData) ? doctorData : []
      )
    } catch (err) {
      console.error(err)
      setApiError(
        err.message || 'Unable to connect to the backend.'
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Filter appointments
  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const term = searchTerm.toLowerCase().trim()

      const matchesSearch =
        !term ||
        (appointment.patient_name || '').toLowerCase().includes(term) ||
        (appointment.doctor_name || '').toLowerCase().includes(term) ||
        (appointment.specialization || '').toLowerCase().includes(term) ||
        String(appointment.appointment_id).includes(term)

      const matchesStatus =
        statusFilter === 'All' ||
        (appointment.status || '').toLowerCase() ===
          statusFilter.toLowerCase()

      return matchesSearch && matchesStatus
    })
  }, [appointments, searchTerm, statusFilter])

  // Statistics
  const stats = useMemo(() => {
    const total = appointments.length

    const scheduled = appointments.filter(
      (a) => a.status === 'Scheduled'
    ).length

    const completed = appointments.filter(
      (a) => a.status === 'Completed'
    ).length

    const cancelled = appointments.filter(
      (a) => a.status === 'Cancelled'
    ).length

    return {
      total,
      scheduled,
      completed,
      cancelled,
    }
  }, [appointments])

  // Format appointment date in Pakistan time
  const formatDate = (value) => {
    if (!value) return 'N/A'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      return String(value).slice(0, 10)
    }

    return new Intl.DateTimeFormat('en-PK', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Karachi',
    }).format(date)
  }

  // Format appointment time
  const formatTime = (value) => {
    if (!value) return 'N/A'

    const time = String(value).slice(0, 5)
    const [hours, minutes] = time.split(':')

    const date = new Date()
    date.setHours(Number(hours), Number(minutes), 0)

    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case 'Scheduled':
        return 'bg-blue-50 text-blue-700 border-blue-200'

      case 'Completed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200'

      case 'Cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200'

      default:
        return 'bg-slate-50 text-slate-600 border-slate-200'
    }
  }

  // Open Add Modal
  const handleAddAppointment = () => {
    setSelectedAppointment(null)
    setIsModalOpen(true)
  }
  useEffect(() => {
  if (location.state?.openNewAppointment) {
    handleAddAppointment()
    navigate(location.pathname, { replace: true, state: null })
  }
}, [location.state, navigate])
  // Open Edit Modal
  const handleEditAppointment = (appointment) => {
    setSelectedAppointment(appointment)
    setIsModalOpen(true)
  }

  // Save appointment
  const handleSaveAppointment = async (appointmentData) => {
    if (
      selectedAppointment &&
      selectedAppointment.appointment_id
    ) {
      await updateAppointment(
        selectedAppointment.appointment_id,
        appointmentData
      )

      showToast(
        'success',
        'Appointment updated successfully!'
      )
    } else {
      await createAppointment(appointmentData)

      showToast(
        'success',
        'New appointment created successfully!'
      )
    }

    await loadData()
  }

  const handleDeleteAppointment = async () => {
  if (!selectedAppointment) return

  try {
    setIsDeleting(true)

    await deleteAppointment(selectedAppointment.appointment_id)

    showToast('success', 'Appointment deleted successfully!')

    setIsDeleteModalOpen(false)
    setSelectedAppointment(null)

    await loadData()
  } catch (err) {
    showToast('error', err.message || 'Failed to delete appointment.')
  } finally {
    setIsDeleting(false)
  }
}

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-800">

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">

        {/* Navbar */}
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          showSearch={false}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">

          {/* Toast */}
          {toast && (
            <div
              className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-sm ${
                toast.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2">
                {toast.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                )}

                <span className="font-semibold">
                  {toast.message}
                </span>
              </div>

              <button onClick={() => setToast(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Backend Error */}
          {apiError && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{apiError}</span>
              </div>

              <button
                onClick={loadData}
                className="px-3 py-2 rounded-lg bg-amber-600 text-white text-xs font-semibold"
              >
                Reconnect
              </button>
            </div>
          )}

          {/* Page Heading */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Appointment Management
                </h1>

                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                  {appointments.length} Records
                </span>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Schedule, manage and track hospital appointments.
              </p>
            </div>

            <div className="flex items-center gap-2.5">

              <button
                onClick={loadData}
                disabled={isLoading}
                className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition"
                title="Refresh appointments"
              >
                <RefreshCw
                  className={`w-4 h-4 ${
                    isLoading ? 'animate-spin text-teal-600' : ''
                  }`}
                />
              </button>

              <button
                onClick={handleAddAppointment}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
              >
                <CalendarPlus className="w-4 h-4" />
                Add Appointment
              </button>

            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">

            <StatCard
              title="Total Appointments"
              value={stats.total}
              icon={CalendarDays}
              trend="All records"
              subtitle="Hospital appointments"
              color="teal"
              isLoading={isLoading}
            />

            <StatCard
              title="Scheduled"
              value={stats.scheduled}
              icon={CalendarClock}
              trend="Upcoming"
              subtitle="Pending consultations"
              color="sky"
              isLoading={isLoading}
            />

            <StatCard
              title="Completed"
              value={stats.completed}
              icon={CalendarCheck}
              trend="Finished"
              subtitle="Completed consultations"
              color="emerald"
              isLoading={isLoading}
            />

            <StatCard
              title="Cancelled"
              value={stats.cancelled}
              icon={CalendarX}
              trend="Cancelled"
              subtitle="Cancelled appointments"
              color="indigo"
              isLoading={isLoading}
            />

          </div>

          {/* Appointment Table */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">

            {/* Search and Filter */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">

              <div className="relative flex-1 max-w-md">

                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </div>

                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search patient, doctor or appointment ID..."
                  className="w-full pl-10 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />

                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">

                <Filter className="w-3.5 h-3.5 text-slate-400" />

                <span className="text-xs font-semibold text-slate-600">
                  Status:
                </span>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
                >
                  <option value="All">All</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

              </div>

            </div>

            {/* Table Content */}
            {isLoading ? (

              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-16 w-full bg-slate-50 rounded-xl animate-pulse"
                  />
                ))}
              </div>

            ) : filteredAppointments.length === 0 ? (

              <div className="py-16 text-center flex flex-col items-center">

                <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3">
                  <CalendarDays className="w-7 h-7" />
                </div>

                <h3 className="text-sm font-bold text-slate-800">
                  No appointments found
                </h3>

                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Try changing your search or status filter.
                </p>

                <button
                  onClick={() => {
                    setSearchTerm('')
                    setStatusFilter('All')
                  }}
                  className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Clear Filters
                </button>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="min-w-full divide-y divide-slate-100 text-left text-xs">

                  <thead className="bg-slate-50/70 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">

                    <tr>
                      <th className="py-3.5 pl-6 pr-3">Appointment</th>
                      <th className="py-3.5 px-3">Patient</th>
                      <th className="py-3.5 px-3">Doctor</th>
                      <th className="py-3.5 px-3">Date & Time</th>
                      <th className="py-3.5 px-3">Status</th>
                      <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100 text-slate-700">

                    {filteredAppointments.map((appointment) => (

                      <tr
                        key={appointment.appointment_id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >

                        {/* Appointment ID */}
                        <td className="py-4 pl-6 pr-3">
                          <div className="font-bold text-slate-900">
                            #{appointment.appointment_id}
                          </div>
                          <span className="text-[10px] text-slate-400">
                            Appointment
                          </span>
                        </td>

                        {/* Patient */}
                        <td className="py-4 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center">
                              <User className="w-4 h-4" />
                            </div>

                            <span className="font-semibold text-slate-800">
                              {appointment.patient_name || 'Unknown Patient'}
                            </span>
                          </div>
                        </td>

                        {/* Doctor */}
                        <td className="py-4 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center">
                              <Stethoscope className="w-4 h-4" />
                            </div>

                            <div>
                              <span className="font-semibold text-slate-800 block">
                                {appointment.doctor_name || 'Unknown Doctor'}
                              </span>

                              <span className="text-[10px] text-slate-400">
                                {appointment.specialization || 'N/A'}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Date and Time */}
                        <td className="py-4 px-3">
                          <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-teal-600" />
                            {formatDate(appointment.appointment_date)}
                          </div>

                          <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-1">
                            <Clock className="w-3.5 h-3.5" />
                            {formatTime(appointment.appointment_time)}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-4 px-3">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full border text-[10px] font-bold ${getStatusBadge(
                              appointment.status
                            )}`}
                          >
                            {appointment.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-4 pl-3 pr-6 text-right">
                          <div className="inline-flex items-center gap-1.5">

                            <button
                              onClick={() =>
                                handleEditAppointment(appointment)
                    
                              }
                              className="p-2 rounded-xl text-slate-500 hover:text-teal-700 hover:bg-teal-50 transition"
                              title="Edit appointment"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => {
                                  setSelectedAppointment(appointment)
                                  setIsDeleteModalOpen(true)
                              }
                              }
                              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                              title="Delete appointment"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                          </div>
                        </td>

                      </tr>

                    ))}

                  </tbody>
                </table>

              </div>
            )}

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">

              <span>
                Showing <strong>{filteredAppointments.length}</strong> of{' '}
                <strong>{appointments.length}</strong> appointments
              </span>

              <span className="text-[11px] text-slate-400">
                Connected to Express MySQL API
              </span>

            </div>

          </div>

        </main>
      </div>

      {/* Add / Edit Modal */}
      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveAppointment}
        appointment={selectedAppointment}
        patients={patients}
        doctors={doctors}
      />
        {/* Delete Confirmation Modal */}
      <DeleteAppointmentModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false)
          setSelectedAppointment(null)
        }}
        onConfirm={handleDeleteAppointment}
        appointment={selectedAppointment}
        isDeleting={isDeleting}
      />
    </div>
  )
}
import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  UserCheck,
  UserPlus,
  Search,
  Filter,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Edit2,
  Trash2,
  Phone,
  Stethoscope,
  Award,
  X,
  Sparkles,
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import DoctorModal from '../components/DoctorModal'
import DeleteDoctorModal from '../components/DeleteDoctorModal'
import {
  fetchDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} from '../services/api'

export default function Doctors() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [doctors, setDoctors] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState(null)

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('')
  const [specializationFilter, setSpecializationFilter] = useState('All')

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedDoctor, setSelectedDoctor] = useState(null)

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [doctorToDelete, setDoctorToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  // Toast Notification
  const [toast, setToast] = useState(null)

  const showToast = (type, message) => {
    setToast({ type, message })
    setTimeout(() => {
      setToast(null)
    }, 4000)
  }

  // Load doctors from backend API
  const loadDoctors = useCallback(async () => {
    setIsLoading(true)
    setApiError(null)
    try {
      const data = await fetchDoctors()
      setDoctors(Array.isArray(data) ? data : [])
    } catch (err) {
      console.warn('Backend connection note:', err.message)
      setApiError(err.message || 'Unable to connect to Express backend')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDoctors()
  }, [loadDoctors])

  // Extract unique specializations for filter dropdown
  const uniqueSpecializations = useMemo(() => {
    const set = new Set()
    doctors.forEach((d) => {
      if (d.specialization && d.specialization.trim()) {
        set.add(d.specialization.trim())
      }
    })
    return Array.from(set).sort()
  }, [doctors])

  // Filter doctors by name or specialization or phone
  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const term = searchTerm.toLowerCase().trim()
      const matchesSearch =
        !term ||
        (doctor.full_name || '').toLowerCase().includes(term) ||
        (doctor.specialization || '').toLowerCase().includes(term) ||
        (doctor.phone || '').toLowerCase().includes(term) ||
        String(doctor.doctor_id || '').includes(term)

      const matchesSpecialization =
        specializationFilter === 'All' ||
        (doctor.specialization || '').toLowerCase() === specializationFilter.toLowerCase()

      return matchesSearch && matchesSpecialization
    })
  }, [doctors, searchTerm, specializationFilter])

  // Statistics
  const stats = useMemo(() => {
    const total = doctors.length
    const specCount = uniqueSpecializations.length
    return {
      total,
      specCount,
    }
  }, [doctors, uniqueSpecializations])

  // Open modal for Adding
  const handleOpenAddModal = () => {
    setSelectedDoctor(null)
    setIsModalOpen(true)
  }

  // Open modal for Editing
  const handleOpenEditModal = (doctor) => {
    setSelectedDoctor(doctor)
    setIsModalOpen(true)
  }

  // Handle Save (Add or Edit)
  const handleSaveDoctor = async (doctorData) => {
    if (selectedDoctor && selectedDoctor.doctor_id) {
      // Edit: PUT /api/doctors/:id
      await updateDoctor(selectedDoctor.doctor_id, doctorData)
      showToast('success', `Doctor "${doctorData.full_name}" updated successfully!`)
    } else {
      // Add: POST /api/doctors
      await createDoctor(doctorData)
      showToast('success', `Doctor "${doctorData.full_name}" registered successfully!`)
    }
    await loadDoctors()
  }

  // Open Delete confirmation
  const handleOpenDeleteModal = (doctor) => {
    setDoctorToDelete(doctor)
    setIsDeleteModalOpen(true)
  }

  // Confirm Delete
  const handleConfirmDelete = async () => {
  if (!doctorToDelete) return

  setIsDeleting(true)
  setDeleteError('')

  try {
    await deleteDoctor(doctorToDelete.doctor_id)

    showToast('success', `Doctor "${doctorToDelete.full_name}" deleted successfully.`)
    setIsDeleteModalOpen(false)
    setDoctorToDelete(null)
    await loadDoctors()

  } catch (err) {
    setDeleteError(err.message || 'Failed to delete doctor record.')
  } finally {
    setIsDeleting(false)
  }
}

  // Avatar helper
  const getAvatarBg = (name = '') => {
    const colors = [
      'bg-teal-700',
      'bg-emerald-700',
      'bg-cyan-700',
      'bg-indigo-700',
      'bg-blue-700',
    ]
    let hash = 0
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash)
    }
    return colors[Math.abs(hash) % colors.length]
  }

  const getInitials = (name = '') => {
    return (
      name
        .replace(/^Dr\.\s*/i, '')
        .split(' ')
        .map((n) => n[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase() || 'MD'
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-800">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar: showSearch=false keeps only ONE search bar above table */}
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          showSearch={false}
        />

        {/* Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          
          {/* Toast Notification Banner */}
          {toast && (
            <div
              className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-sm animate-fadeIn ${
                toast.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {toast.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <span className="font-semibold">{toast.message}</span>
              </div>
              <button
                onClick={() => setToast(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
                aria-label="Dismiss toast"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Backend Connection Notice */}
          {apiError && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <span className="font-bold">Backend Server Notice:</span> Unable to reach Express API at{' '}
                  <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">
                    http://localhost:5000/api/doctors
                  </code>
                  .
                  <p className="text-amber-700 text-xs mt-0.5">
                    Make sure your backend server is running (<code className="font-mono">node server.js</code>).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={loadDoctors}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold text-xs transition shrink-0"
              >
                Reconnect
              </button>
            </div>
          )}

          {/* Header Row: Title & Action Button */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Doctor Management
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                  {doctors.length} Specialists
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500 font-normal">
                Manage registered hospital physicians, medical specializations, and departmental roster.
              </p>
            </div>

            {/* Actions: Refresh & Add Doctor */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={loadDoctors}
                disabled={isLoading}
                className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-semibold transition"
                title="Refresh Doctor List"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-teal-600' : ''}`} />
              </button>

              <button
                type="button"
                onClick={handleOpenAddModal}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-teal-700/20 transition active:scale-[0.99]"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Doctor</span>
              </button>
            </div>
          </div>

          {/* Quick Statistics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard
              title="Total Doctors"
              value={stats.total}
              icon={UserCheck}
              trend="+100%"
              subtitle="Registered hospital specialists"
              color="teal"
              isLoading={isLoading}
            />

            <StatCard
              title="Specializations"
              value={stats.specCount}
              icon={Stethoscope}
              trend={`${stats.specCount} depts`}
              subtitle="Clinical departments covered"
              color="emerald"
              isLoading={isLoading}
            />

         <StatCard
    title="Total Doctors"
    value={stats.total}
    icon={Award}
    trend="Registered"
    subtitle="Doctors in the hospital database"
    color="sky"
    isLoading={isLoading}
/>

<StatCard
    title="Department Coverage"
    value="OPD / IPD"
    icon={Sparkles}
    trend="Medical Services"
    subtitle="Outpatient and inpatient care"
    color="indigo"
    isLoading={isLoading}
/>
          </div>

          {/* Doctor Table Card */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col justify-between">
            {/* Table Toolbar & Single Search Bar */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white">
              {/* Single Search Bar */}
              <div className="relative flex-1 max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by doctor name or specialization..."
                  className="w-full pl-10 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Specialization Filter Dropdown */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-600">Specialization:</span>
                  <select
                    value={specializationFilter}
                    onChange={(e) => setSpecializationFilter(e.target.value)}
                    className="bg-transparent font-medium text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Specializations</option>
                    {uniqueSpecializations.map((spec) => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Table Content */}
            {isLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div
                    key={n}
                    className="h-16 w-full bg-slate-50 border border-slate-100 rounded-xl animate-pulse"
                  />
                ))}
              </div>
            ) : filteredDoctors.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center justify-center p-6">
                <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3">
                  <UserCheck className="w-7 h-7" />
                </div>
                {searchTerm || specializationFilter !== 'All' ? (
                  <>
                    <h3 className="text-sm font-bold text-slate-800">
                      No matching doctors found
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mb-4">
                      No specialists matched "{searchTerm}". Try clearing your search keyword or specialization filter.
                    </p>
                    <button
                      onClick={() => {
                        setSearchTerm('')
                        setSpecializationFilter('All')
                      }}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                    >
                      Clear All Filters
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="text-sm font-bold text-slate-800">
                      No doctors registered yet
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mb-4">
                      Add your first medical specialist to build your hospital staff roster.
                    </p>
                    <button
                      onClick={handleOpenAddModal}
                      className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-xs transition"
                    >
                      + Add First Doctor
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                  <thead className="bg-slate-50/70 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3.5 pl-6 pr-3 font-medium">Doctor Details</th>
                      <th className="py-3.5 px-3 font-medium">Specialization</th>
                      <th className="py-3.5 px-3 font-medium">Contact Phone</th>
                      <th className="py-3.5 px-3 font-medium">Roster Status</th>
                      <th className="py-3.5 pl-3 pr-6 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredDoctors.map((doctor) => {
                      const avatarBg = getAvatarBg(doctor.full_name || '')
                      const initials = getInitials(doctor.full_name || '')

                      return (
                        <tr
                          key={doctor.doctor_id}
                          className="hover:bg-slate-50/80 transition-colors group"
                        >
                          {/* Doctor Details */}
                          <td className="py-4 pl-6 pr-3">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-full ${avatarBg} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs`}
                              >
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <span className="font-bold text-slate-900 block truncate group-hover:text-teal-700 transition">
                                  {doctor.full_name}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  ID: #{doctor.doctor_id}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Specialization */}
                          <td className="py-4 px-3">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-semibold">
                              <Stethoscope className="w-3 h-3 text-teal-600" />
                              <span>{doctor.specialization || 'General Medicine'}</span>
                            </div>
                          </td>

                          {/* Phone Number */}
                          <td className="py-4 px-3">
                            <a
                              href={`tel:${doctor.phone}`}
                              className="inline-flex items-center gap-1.5 text-slate-700 hover:text-teal-700 font-medium transition"
                            >
                              <Phone className="w-3.5 h-3.5 text-teal-600" />
                              <span>{doctor.phone || 'N/A'}</span>
                            </a>
                          </td>

                          {/* Status */}
                          <td className="py-4 px-3">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              Active on Duty
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-4 pl-3 pr-6 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {/* Edit Button */}
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(doctor)}
                                className="p-2 rounded-xl text-slate-500 hover:text-teal-700 hover:bg-teal-50 transition"
                                title="Edit doctor record"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => handleOpenDeleteModal(doctor)}
                                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                                title="Delete doctor record"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Table Footer */}
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
              <span>
                Showing <strong>{filteredDoctors.length}</strong> of{' '}
                <strong>{doctors.length}</strong> registered doctors
              </span>
              <span className="text-[11px] text-slate-400">
                Connected to Express MySQL API
              </span>
            </div>
          </div>
        </main>
      </div>

      {/* Add / Edit Doctor Modal */}
      <DoctorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveDoctor}
        doctor={selectedDoctor}
      />

      {/* Delete Doctor Confirmation Modal */}
      <DeleteDoctorModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        doctor={doctorToDelete}
        isDeleting={isDeleting}
        deleteError={deleteError}
      />
    </div>
  )
}

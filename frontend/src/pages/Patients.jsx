import React, { useState, useEffect, useCallback, useMemo } from 'react'
import {
  Users,
  UserPlus,
  Search,
  Filter,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Edit2,
  Trash2,
  Phone,
  MapPin,
  Calendar,
  X,
  ChevronRight,
} from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import PatientModal from '../components/PatientModal'
import DeletePatientModal from '../components/DeletePatientModal'
import {
  fetchPatients,
  createPatient,
  updatePatient,
  deletePatient,
} from '../services/api'

export default function Patients() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [patients, setPatients] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState(null)

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('')
  const [genderFilter, setGenderFilter] = useState('All')

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState(null)

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [patientToDelete, setPatientToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  // Feedback Notification Toast
  const [toast, setToast] = useState(null)

  const showToast = (type, message) => {
    setToast({ type, message })
    setTimeout(() => {
      setToast(null)
    }, 4000)
  }

  // Load patients from backend API
  const loadPatients = useCallback(async () => {
    setIsLoading(true)
    setApiError(null)
    try {
      const data = await fetchPatients()
      setPatients(Array.isArray(data) ? data : [])
    } catch (err) {
      console.warn('Backend connection note:', err.message)
      setApiError(err.message || 'Unable to connect to Express backend')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPatients()
  }, [loadPatients])

  // Filter patients by name, phone, address, or ID
  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      const term = searchTerm.toLowerCase().trim()
      const matchesSearch =
        !term ||
        (patient.full_name || '').toLowerCase().includes(term) ||
        (patient.phone || '').toLowerCase().includes(term) ||
        (patient.address || '').toLowerCase().includes(term) ||
        String(patient.patient_id || '').includes(term)

      const matchesGender =
        genderFilter === 'All' ||
        (patient.gender || '').toLowerCase() === genderFilter.toLowerCase()

      return matchesSearch && matchesGender
    })
  }, [patients, searchTerm, genderFilter])

  // Statistics calculations
  const stats = useMemo(() => {
    const total = patients.length
    const male = patients.filter((p) => (p.gender || '').toLowerCase() === 'male').length
    const female = patients.filter((p) => (p.gender || '').toLowerCase() === 'female').length
    const avgAge =
      total > 0
        ? Math.round(patients.reduce((acc, p) => acc + (Number(p.age) || 0), 0) / total)
        : 0

    return { total, male, female, avgAge }
  }, [patients])

  // Open modal for Adding
  const handleOpenAddModal = () => {
    setSelectedPatient(null)
    setIsModalOpen(true)
  }

  // Open modal for Editing
  const handleOpenEditModal = (patient) => {
    setSelectedPatient(patient)
    setIsModalOpen(true)
  }

  // Handle Save (Add or Edit)
  const handleSavePatient = async (patientData) => {
    if (selectedPatient && selectedPatient.patient_id) {
      // Edit: PUT /api/patients/:id
      await updatePatient(selectedPatient.patient_id, patientData)
      showToast('success', `Patient "${patientData.full_name}" updated successfully!`)
    } else {
      // Add: POST /api/patients
      await createPatient(patientData)
      showToast('success', `Patient "${patientData.full_name}" registered successfully!`)
    }
    await loadPatients()
  }

  // Open Delete confirmation
  const handleOpenDeleteModal = (patient) => {
    setPatientToDelete(patient)
    setIsDeleteModalOpen(true)
  }

  // Confirm Delete
  const handleConfirmDelete = async () => {
  if (!patientToDelete) return

  setIsDeleting(true)
  setDeleteError('')

  try {
    await deletePatient(patientToDelete.patient_id)

    showToast('success', `Patient "${patientToDelete.full_name}" deleted successfully.`)
    setIsDeleteModalOpen(false)
    setPatientToDelete(null)
    await loadPatients()

  } catch (err) {
    setDeleteError(err.message || 'Failed to delete patient record.')
  } finally {
    setIsDeleting(false)
  }
}

  // Avatar helper
  const getAvatarBg = (name = '') => {
    const colors = [
      'bg-teal-600',
      'bg-emerald-600',
      'bg-cyan-600',
      'bg-blue-600',
      'bg-indigo-600',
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
        .split(' ')
        .map((n) => n[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase() || 'PT'
    )
  }

  // Gender badge helper
const getGenderBadge = (gender = '') => {
    const g = (gender || '').toLowerCase()

    if (g === 'male') {
      return 'bg-blue-50 text-blue-700 border-blue-200'
    }

    if (g === 'female') {
      return 'bg-rose-50 text-rose-700 border-rose-200'
    }

    return 'bg-purple-50 text-purple-700 border-purple-200'
}

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-800">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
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
                    http://localhost:5000/api/patients
                  </code>
                  .
                  <p className="text-amber-700 text-xs mt-0.5">
                    Make sure your backend server is running (<code className="font-mono">node server.js</code>).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={loadPatients}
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
                  Patient Management
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                  {patients.length} Records
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-500 font-normal">
                Manage registered hospital patients, records, and clinical profiles in real time.
              </p>
            </div>

            {/* Add Patient Button */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={loadPatients}
                disabled={isLoading}
                className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-semibold transition"
                title="Refresh Patient List"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-teal-600' : ''}`} />
              </button>

              <button
                type="button"
                onClick={handleOpenAddModal}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-teal-700/20 transition active:scale-[0.99]"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Patient</span>
              </button>
            </div>
          </div>

          {/* Quick Statistics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard
              title="Total Patients"
              value={stats.total}
              icon={Users}
              trend="+100%"
              subtitle="Registered hospital records"
              color="teal"
              isLoading={isLoading}
            />

            <StatCard
              title="Male Patients"
              value={stats.male}
              icon={Users}
              trend={`${stats.total > 0 ? Math.round((stats.male / stats.total) * 100) : 0}%`}
              subtitle="Male clinical profiles"
              color="sky"
              isLoading={isLoading}
            />

            <StatCard
              title="Female Patients"
              value={stats.female}
              icon={Users}
              trend={`${stats.total > 0 ? Math.round((stats.female / stats.total) * 100) : 0}%`}
              subtitle="Female clinical profiles"
              color="emerald"
              isLoading={isLoading}
            />

            <StatCard
              title="Average Age"
              value={`${stats.avgAge} yrs`}
              icon={Calendar}
              trend="General OPD"
              subtitle="Mean age of registered cohort"
              color="indigo"
              isLoading={isLoading}
            />
          </div>

          {/* Patient Table Card */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col justify-between">
            {/* Table Toolbar & Search */}
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white">
              <div className="relative flex-1 max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by patient name, phone, or address..."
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

              {/* Gender Filter Dropdown */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-semibold text-slate-600">Gender:</span>
                  <select
                    value={genderFilter}
                    onChange={(e) => setGenderFilter(e.target.value)}
                    className="bg-transparent font-medium text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="All">All Genders</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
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
            ) : filteredPatients.length === 0 ? (
              <div className="py-16 text-center flex flex-col items-center justify-center p-6">
                <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3">
                  <Users className="w-7 h-7" />
                </div>
                {searchTerm || genderFilter !== 'All' ? (
                  <>
                    <h3 className="text-sm font-bold text-slate-800">
                      No matching patients found
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mb-4">
                      No patient records matched "{searchTerm}". Try clearing your filters or search keywords.
                    </p>
                    <button
                      onClick={() => {
                        setSearchTerm('')
                        setGenderFilter('All')
                      }}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                    >
                      Clear All Filters
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="text-sm font-bold text-slate-800">
                      No patients registered yet
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mb-4">
                      Start by registering your first patient to begin tracking consultations and appointments.
                    </p>
                    <button
                      onClick={handleOpenAddModal}
                      className="px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-xs transition"
                    >
                      + Add First Patient
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
                  <thead className="bg-slate-50/70 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3.5 pl-6 pr-3 font-medium">Patient Details</th>
                      <th className="py-3.5 px-3 font-medium">Age & Gender</th>
                      <th className="py-3.5 px-3 font-medium">Phone Number</th>
                      <th className="py-3.5 px-3 font-medium">Address</th>
                      <th className="py-3.5 pl-3 pr-6 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {filteredPatients.map((patient) => {
                      const avatarBg = getAvatarBg(patient.full_name || '')
                      const initials = getInitials(patient.full_name || '')

                      return (
                        <tr
                          key={patient.patient_id}
                          className="hover:bg-slate-50/80 transition-colors group"
                        >
                          {/* Patient Details */}
                          <td className="py-4 pl-6 pr-3">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-full ${avatarBg} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs`}
                              >
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <span className="font-bold text-slate-900 block truncate group-hover:text-teal-700 transition">
                                  {patient.full_name}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  ID: #{patient.patient_id}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Age & Gender */}
                          <td className="py-4 px-3">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-800">
                                {patient.age} yrs
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getGenderBadge(
                                  patient.gender
                                )}`}
                              >
                                {patient.gender}
                              </span>
                            </div>
                          </td>

                          {/* Phone Number */}
                          <td className="py-4 px-3">
                            <a
                              href={`tel:${patient.phone}`}
                              className="inline-flex items-center gap-1.5 text-slate-700 hover:text-teal-700 font-medium transition"
                            >
                              <Phone className="w-3.5 h-3.5 text-teal-600" />
                              <span>{patient.phone || 'N/A'}</span>
                            </a>
                          </td>

                          {/* Address */}
                          <td className="py-4 px-3 max-w-xs">
                            <div className="flex items-start gap-1.5 text-slate-600">
                              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                              <span className="truncate" title={patient.address}>
                                {patient.address || 'No address registered'}
                              </span>
                            </div>
                          </td>

                          {/* Actions */}
                          <td className="py-4 pl-3 pr-6 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              {/* Edit Button */}
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(patient)}
                                className="p-2 rounded-xl text-slate-500 hover:text-teal-700 hover:bg-teal-50 transition"
                                title="Edit patient record"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => handleOpenDeleteModal(patient)}
                                className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition"
                                title="Delete patient record"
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
                Showing <strong>{filteredPatients.length}</strong> of{' '}
                <strong>{patients.length}</strong> total patients
              </span>
              <span className="text-[11px] text-slate-400">
                Connected to Express MySQL API
              </span>
            </div>
          </div>
        </main>
      </div>

      {/* Add / Edit Patient Modal */}
      <PatientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSavePatient}
        patient={selectedPatient}
      />

      {/* Delete Patient Confirmation Modal */}
      <DeletePatientModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        patient={patientToDelete}
        isDeleting={isDeleting}
        deleteError={deleteError}
      />
    </div>
  )
}

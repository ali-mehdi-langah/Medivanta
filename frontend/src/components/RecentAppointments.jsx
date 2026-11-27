import React from 'react'
import { Calendar, Clock, User, Stethoscope, AlertCircle, RefreshCw } from 'lucide-react'

export default function RecentAppointments({
  appointments = [],
  isLoading = false,
  error = null,
  onRetry,
}) {
 const getStatusBadge = (status) => {
  const s = (status || '').toLowerCase()

  if (s.includes('scheduled')) {
    return 'bg-sky-50 text-sky-700 border-sky-200'
  }

  if (s.includes('complete')) {
    return 'bg-teal-50 text-teal-700 border-teal-200'
  }

  if (s.includes('cancel')) {
    return 'bg-rose-50 text-rose-700 border-rose-200'
  }

  return 'bg-slate-50 text-slate-700 border-slate-200'
}

  // Format Date (e.g. "2026-11-10T00:00:00.000Z" -> "Nov 10, 2026")
  const formatDate = (dateString) => {
  if (!dateString) return 'N/A'

  const date = String(dateString).slice(0, 10)
  const [year, month, day] = date.split('-')

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
  // Format Time (e.g. "09:00:00" -> "09:00 AM")
  const formatTime = (timeString) => {
    if (!timeString) return 'N/A'
    try {
      if (timeString.includes(':')) {
        const parts = timeString.split(':')
        const hours = parseInt(parts[0], 10)
        const minutes = parts[1]
        const ampm = hours >= 12 ? 'PM' : 'AM'
        const formattedHours = hours % 12 || 12
        return `${String(formattedHours).padStart(2, '0')}:${minutes} ${ampm}`
      }
      return timeString
    } catch {
      return timeString
    }
  }

  // Generate consistent initial colors for patient avatars
  const getAvatarBg = (name = '') => {
    const colors = [
      'bg-teal-500',
      'bg-emerald-500',
      'bg-cyan-500',
      'bg-indigo-500',
      'bg-blue-500',
    ]
    let hash = 0
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash)
    }
    return colors[Math.abs(hash) % colors.length]
  }

  const getInitials = (name = '') => {
    return name
      .split(' ')
      .map((part) => part[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'PT'
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            Recent Appointments
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upcoming and registered clinical appointments from database
          </p>
        </div>

        {onRetry && (
          <button
            onClick={onRetry}
            className="flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:text-teal-700 bg-teal-50 hover:bg-teal-100/70 px-3 py-1.5 rounded-xl transition"
            title="Refresh appointments"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-3 py-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-16 w-full bg-slate-50 border border-slate-100 rounded-xl animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="py-8 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mb-3">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            Unable to load appointments from server
          </p>
          <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4">
            {error} (Ensure backend is running at http://localhost:5000)
          </p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-2 bg-teal-700 text-white rounded-xl text-xs font-semibold hover:bg-teal-800 transition"
            >
              Retry Connection
            </button>
          )}
        </div>
      ) : appointments.length === 0 ? (
        <div className="py-12 text-center flex flex-col items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
            <Calendar className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            No appointments scheduled yet
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            New patient consultations added to the system will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-5 sm:mx-0">
          <div className="inline-block min-w-full align-middle">
            <table className="min-w-full divide-y divide-slate-100">
              <thead>
                <tr className="text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3 pl-5 sm:pl-0 font-medium">Patient</th>
                  <th className="pb-3 font-medium">Doctor</th>
                  <th className="pb-3 font-medium">Date & Time</th>
                  <th className="pb-3 pr-5 sm:pr-0 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs text-slate-700">
                {appointments.slice(0, 6).map((app, index) => {
                  const avatarBg = getAvatarBg(app.patient_name || '')
                  const initials = getInitials(app.patient_name || '')

                  return (
                    <tr
                      key={app.appointment_id || index}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
                      {/* Patient Name */}
                      <td className="py-3.5 pl-5 sm:pl-0">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-8 h-8 rounded-full ${avatarBg} text-white font-bold text-[11px] flex items-center justify-center shrink-0 shadow-xs`}
                          >
                            {initials}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900 block">
                              {app.patient_name || 'Anonymous Patient'}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              ID: #{app.appointment_id || (index + 1)}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Doctor Name */}
                      <td className="py-3.5">
                        <div className="flex items-center gap-2">
                          <Stethoscope className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                          <div>
                            <span className="font-medium text-slate-800 block">
                              {app.doctor_name || 'General Doctor'}
                            </span>
                            {app.specialization && (
                              <span className="text-[10px] text-slate-400 block">
                                {app.specialization}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="py-3.5">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            <span>{formatDate(app.appointment_date)}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                            <Clock className="w-3 h-3" />
                            <span>{formatTime(app.appointment_time)}</span>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 pr-5 sm:pr-0 text-right">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getStatusBadge(
                            app.status
                          )}`}
                        >
                          {app.status || 'Confirmed'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

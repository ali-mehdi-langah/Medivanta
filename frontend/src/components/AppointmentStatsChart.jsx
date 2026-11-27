import React from 'react'
import { CalendarCheck, Clock, CheckCircle2, AlertCircle } from 'lucide-react'

export default function AppointmentStatsChart({ appointments = [] }) {
  const total = appointments.length

  // Calculate statistics using actual appointment statuses
const scheduledCount = appointments.filter(
  (a) => a.status === 'Scheduled'
).length

const completedCount = appointments.filter(
  (a) => a.status === 'Completed'
).length

const cancelledCount = appointments.filter(
  (a) => a.status === 'Cancelled'
).length

  // Calculate percentage safely
  const getPct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0)

  const stats = [
  {
    label: 'Scheduled',
    count: scheduledCount,
    pct: getPct(scheduledCount),
    color: 'bg-teal-600',
    textColor: 'text-teal-700',
    bgColor: 'bg-teal-50',
    icon: CalendarCheck,
  },
  {
    label: 'Completed',
    count: completedCount,
    pct: getPct(completedCount),
    color: 'bg-emerald-500',
    textColor: 'text-emerald-700',
    bgColor: 'bg-emerald-50',
    icon: CheckCircle2,
  },
  {
    label: 'Cancelled',
    count: cancelledCount,
    pct: getPct(cancelledCount),
    color: 'bg-amber-400',
    textColor: 'text-amber-700',
    bgColor: 'bg-amber-50',
    icon: AlertCircle,
  },
]

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
            Appointment Distribution
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time status breakdown from {total} appointments
          </p>
        </div>
        <div className="text-right">
          <span className="text-xl sm:text-2xl font-black text-slate-800">
            {total}
          </span>
          <span className="text-[10px] uppercase font-semibold text-slate-400 block tracking-wider">
            Total Booked
          </span>
        </div>
      </div>

      {/* Stacked Progress Bar */}
      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex my-2">
        {total === 0 ? (
          <div className="w-full h-full bg-slate-200" />
        ) : (
          stats.map((item) => (
            <div
              key={item.label}
              style={{ width: `${item.pct}%` }}
              className={`${item.color} transition-all duration-500`}
              title={`${item.label}: ${item.count} (${item.pct}%)`}
            />
          ))
        )}
      </div>

      {/* Grid of Status Cards */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        {stats.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.label}
              className={`p-3 rounded-xl ${item.bgColor} border border-slate-100 flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold text-slate-600 truncate">
                  {item.label}
                </span>
                <Icon className={`w-3.5 h-3.5 ${item.textColor}`} />
              </div>
              <div className="flex items-baseline justify-between">
                <span className={`text-lg font-bold ${item.textColor}`}>
                  {item.count}
                </span>
                <span className="text-[10px] font-semibold text-slate-400">
                  {item.pct}%
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
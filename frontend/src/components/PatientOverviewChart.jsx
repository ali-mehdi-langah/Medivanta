import React, { useState } from 'react'

export default function PatientOverviewChart({ totalPatients = 0, appointments = [] }) {
  const [filter, setFilter] = useState('Week')

  const today = new Date()

  const filteredAppointments = appointments.filter((appointment) => {
    if (appointment.status === 'Cancelled') return false

    const [year, month, day] = String(appointment.appointment_date)
      .split('T')[0]
      .split('-')
      .map(Number)

    const appointmentDate = new Date(year, month - 1, day)

    if (filter === 'Week') {
      const startOfWeek = new Date(today)
      startOfWeek.setHours(0, 0, 0, 0)
      startOfWeek.setDate(today.getDate() - today.getDay())

      const endOfWeek = new Date(startOfWeek)
      endOfWeek.setDate(startOfWeek.getDate() + 7)

      return appointmentDate >= startOfWeek && appointmentDate < endOfWeek
    }

    if (filter === 'Month') {
      return (
        appointmentDate.getMonth() === today.getMonth() &&
        appointmentDate.getFullYear() === today.getFullYear()
      )
    }

    return appointmentDate.getFullYear() === today.getFullYear()
  })

  const chartData = (() => {
    if (filter === 'Week') {
      const startOfWeek = new Date(today)
      startOfWeek.setHours(0, 0, 0, 0)
      startOfWeek.setDate(today.getDate() - today.getDay())

      return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(startOfWeek)
        date.setDate(startOfWeek.getDate() + index)

        const count = filteredAppointments.filter((appointment) => {
          const [year, month, day] = String(appointment.appointment_date)
            .split('T')[0]
            .split('-')
            .map(Number)

          const appointmentDate = new Date(year, month - 1, day)

          return appointmentDate.toDateString() === date.toDateString()
        }).length

        return {
          label: date.toLocaleDateString('en-US', { weekday: 'short' }),
          count,
        }
      })
    }

    if (filter === 'Month') {
      const daysInMonth = new Date(
        today.getFullYear(),
        today.getMonth() + 1,
        0
      ).getDate()

      return Array.from({ length: daysInMonth }, (_, index) => {
        const day = index + 1

        return {
          label: String(day),
          count: filteredAppointments.filter((appointment) => {
            const appointmentDay = Number(
              String(appointment.appointment_date).split('T')[0].split('-')[2]
            )
            return appointmentDay === day
          }).length,
        }
      })
    }

    return Array.from({ length: 12 }, (_, index) => {
      const month = index

      return {
        label: new Date(today.getFullYear(), month).toLocaleDateString(
          'en-US',
          { month: 'short' }
        ),
        count: filteredAppointments.filter((appointment) => {
          const appointmentMonth = Number(
            String(appointment.appointment_date).split('T')[0].split('-')[1]
          )
          return appointmentMonth - 1 === month
        }).length,
      }
    })
  })()

  const maxVal = Math.max(...chartData.map((item) => item.count), 1)

  const average =
    chartData.length > 0
      ? (filteredAppointments.length / chartData.length).toFixed(1)
      : '0'

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 sm:p-6 flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Patient Overview
            </h2>
            <span className="text-xs bg-teal-50 text-teal-700 font-semibold px-2 py-0.5 rounded-md">
              {totalPatients} Total
            </span>
          </div>

          <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-700"></span>
            <span>Appointments Booked</span>
          </div>
        </div>

        <div className="flex items-center p-1 bg-slate-100 rounded-xl text-xs font-semibold">
          {['Week', 'Month', 'Year'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1 rounded-lg transition ${
                filter === tab
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="h-44 flex items-end justify-between gap-1 sm:gap-3 pt-4 border-b border-slate-100 pb-2">
        {chartData.map((item, index) => {
          const height = Math.round((item.count / maxVal) * 100)

          return (
            <div
              key={`${item.label}-${index}`}
              className="flex-1 flex flex-col items-center gap-2 h-full justify-end group min-w-0"
            >
              <div className="w-full flex items-end justify-center h-full">
                <div
                  style={{ height: `${height}%` }}
                  className="w-full max-w-5 bg-teal-700 rounded-t-md transition-all duration-500 group-hover:bg-teal-800"
                  title={`Appointments: ${item.count}`}
                />
              </div>

              <span className="text-[10px] sm:text-[11px] font-medium text-slate-400 group-hover:text-slate-700 transition">
                {item.label}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-500 pt-1">
        <span>
          Daily Average: <strong>{average} appointments</strong>
        </span>
        <span className="text-teal-700 font-semibold">
          {filteredAppointments.length} Total Booked
        </span>
      </div>
    </div>
  )
}
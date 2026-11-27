import React from 'react'
import {UserCheck, Calendar } from 'lucide-react'

export default function HospitalQuickStats({ doctorsCount = 0 }) {
  const currentDate = new Date()
  const monthName = currentDate.toLocaleString('default', { month: 'long' })
  const currentYear = currentDate.getFullYear()
  const todayDay = currentDate.getDate()

  // Generate mini calendar days for current week
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  return (
    <div className="space-y-5">
      {/* Mini Calendar Card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-teal-600" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              {monthName} {currentYear}
            </h3>
          </div>
          <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
            Today: {todayDay}
          </span>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400 mb-2">
          {weekDays.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        {/* Days grid preview */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-700">
          {[...Array(7)].map((_, i) => {
            const dayNum = todayDay - 3 + i
            const isToday = dayNum === todayDay
            return (
              <div
                key={i}
                className={`py-1.5 rounded-xl transition ${
                  isToday
                    ? 'bg-teal-700 text-white font-bold shadow-xs'
                    : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                {dayNum > 0 ? dayNum : 28 + dayNum}
              </div>
            )
          })}
        </div>
      </div>

      {/* Alerts & Notifications matching reference */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">
            Alerts & Hospital Status
          </h3>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>
        
        {/* Alerts items */}
          <div className="text-xs text-slate-400 py-2">
            No hospital alerts configured.
                </div>

        {/* Hospital Occupancy Progress */}
        <div className="pt-2 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between text-xs pt-1">
            <span className="font-medium text-slate-600 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              Medical Specialists on Duty
            </span>
            <span className="font-bold text-slate-800">{doctorsCount} active</span>
          </div>
        </div>
      </div>
    </div>
  )
}

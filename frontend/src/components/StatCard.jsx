import React from 'react'
import { MoreHorizontal } from 'lucide-react'

export default function StatCard({
  title,
  value,
  icon: Icon,
  subtitle = 'Updated from database',
  color = 'teal',
  isLoading = false,
}) {
  const colorMap = {
    teal: {
      bg: 'bg-teal-50',
      text: 'text-teal-700'
    },
    emerald: {
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      badgeBg: 'bg-emerald-100/70',
      badgeText: 'text-emerald-800',
    },
    sky: {
      bg: 'bg-sky-50',
      text: 'text-sky-700',
      badgeBg: 'bg-sky-100/70',
      badgeText: 'text-sky-800',
    },
    indigo: {
      bg: 'bg-indigo-50',
      text: 'text-indigo-700',
      badgeBg: 'bg-indigo-100/70',
      badgeText: 'text-indigo-800',
    },
  }

  const theme = colorMap[color] || colorMap.teal

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between">
      {/* Top row: Icon, title & options */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl ${theme.bg} ${theme.text} flex items-center justify-center shrink-0`}>
            {Icon && <Icon className="w-4 h-4" />}
          </div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {title}
          </span>
        </div>
        <button
          type="button"
          className="text-slate-300 hover:text-slate-500 p-1"
          aria-label="Options"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Value & Trend */}
      <div className="flex items-baseline justify-between mt-1">
        {isLoading ? (
          <div className="h-8 w-20 bg-slate-100 animate-pulse rounded-lg" />
        ) : (
          <span className="text-1xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {typeof value === 'number' ? value.toLocaleString() : value}
          </span>
        )}
      </div>

      {/* Subtitle */}
      <p className="mt-2 text-[11px] text-slate-400 font-medium">
        {subtitle}
      </p>
    </div>
  )
}

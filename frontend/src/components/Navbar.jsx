import React from 'react'
import { Search, Bell, Settings, Menu } from 'lucide-react'

export default function Navbar({
  onOpenSidebar,
  searchTerm,
  onSearchChange,
  showSearch = true,
  title,
}) {
    // Get logged-in user information
  const savedUser =
    localStorage.getItem('medivanta_user') ||
    sessionStorage.getItem('medivanta_user')

  let currentUser = {}

  try {
    currentUser = savedUser ? JSON.parse(savedUser) : {}
  } catch {
    currentUser = {}
  }

  const displayName =
    currentUser.full_name || currentUser.name || currentUser.email || 'User'

  const displayRole =
    currentUser.role?.charAt(0).toUpperCase() +
    currentUser.role?.slice(1) || 'Staff'

  const initials = displayName
    .split(' ')
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-100 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
      {/* Left: Mobile hamburger & Search bar (if enabled) */}
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 focus:outline-none"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {showSearch ? (
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchTerm || ''}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              placeholder="Search patients, doctors, or appointments..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition"
            />
          </div>
        ) : title ? (
          <span className="text-xs sm:text-sm font-semibold text-slate-600 hidden sm:inline-block">
            {title}
          </span>
        ) : null}
      </div>

      {/* Right: Quick actions & Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
       <div
                className="p-2 rounded-xl text-slate-500"
                aria-label="Settings"
                title="Settings"
                  >
  <Settings className="w-4 h-4" />
</div>

       <div
        className="p-2 rounded-xl text-slate-500"
           aria-label="Notifications"
          title="Notifications"
          >
        <Bell className="w-4 h-4" />
        </div>

        {/* User Profile */}
<div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-slate-200">
  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-400 text-white font-semibold text-xs flex items-center justify-center ring-2 ring-teal-100">
    {initials}
  </div>

  <div className="hidden md:block">
    <span className="block text-xs font-semibold text-slate-700">
      {displayName}
    </span>
    <span className="block text-[10px] text-slate-400">
      {displayRole}
    </span>
  </div>
</div>
      </div>
    </header>
  )
}

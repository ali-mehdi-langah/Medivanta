  import React from 'react'
  import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  UserCheck,
  CalendarDays,
  LogOut,
  X,
  ClipboardList,
} from 'lucide-react'
  import medivantaLogo from '../assets/medivanta-logo.png'

  export default function Sidebar({ isOpen, onClose }) {
    const location = useLocation()
    const navigate = useNavigate()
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

const displayEmail = currentUser.email || ''

const initials = displayName
  .split(' ')
  .map((word) => word[0])
  .slice(0, 2)
  .join('')
  .toUpperCase()
    const mainNavItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Patients', path: '/patients', icon: Users },
  { name: 'Doctors', path: '/doctors', icon: UserCheck },
  { name: 'Doctor Requests', path: '/doctor-requests', icon: ClipboardList },
  { name: 'Appointments', path: '/appointments', icon: CalendarDays },
]

const secondaryNavItems = []

  const handleLogout = () => {
    // Clear authentication information
    localStorage.removeItem('medivanta_token')
    localStorage.removeItem('medivanta_user')

    sessionStorage.removeItem('medivanta_token')
    sessionStorage.removeItem('medivanta_user')

    // Redirect to login
    navigate('/login', { replace: true })
  }

    const handleNavClick = (item) => {
      if (item.disabledNotice) {
        alert(`${item.name}: ${item.disabledNotice}`)
      }
      if (onClose) onClose()
    }

    return (
      <>
        {/* Mobile Backdrop */}
        {isOpen && (
          <div
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          />
        )}

        {/* Sidebar container */}
        <aside
          className={`fixed lg:sticky top-0 left-0 z-50 h-screen max-h-screen overflow-y-auto w-64 bg-white border-r border-slate-100 flex flex-col justify-between p-5 transition-transform duration-300 ease-in-out shrink-0 ${
            isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          {/* Top: Logo & Close Button (Mobile) */}
          <div>
            <div className="flex items-center justify-between pb-6 border-b border-slate-100">
              <Link to="/dashboard" className="flex items-center gap-3 group">
                <img
                  src={medivantaLogo}
                  alt="Medivanta Logo"
                  className="h-9 w-auto object-contain transition-transform group-hover:scale-105"
                />
                <div>
                  <span className="text-lg font-bold text-slate-900 tracking-tight block leading-tight">
                    Medivanta
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-teal-600 font-semibold block">
                    Hospital System
                  </span>
                </div>
              </Link>

              <button
                onClick={onClose}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Primary Navigation Items */}
            <div className="mt-6 space-y-1.5">
              <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Main Menu
              </p>
              {mainNavItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path

                return !item.disabledNotice ? (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => onClose && onClose()}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition duration-150 ${
                      isActive
                        ? 'bg-teal-700 text-white shadow-md shadow-teal-700/20'
                        : 'text-slate-600 hover:bg-teal-50 hover:text-teal-700'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                    {item.name}
                  </Link>
                ) : (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-teal-700 transition duration-150 group"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-slate-400 group-hover:text-teal-600 transition" />
                      <span>{item.name}</span>
                    </div>
                    <span className="text-[10px] font-normal text-slate-400 bg-slate-100 group-hover:bg-teal-50 group-hover:text-teal-600 px-1.5 py-0.5 rounded">
                      Ready
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Secondary Reference Items (as displayed in reference dashboard) */}
            <div className="mt-6 pt-5 border-t border-slate-100 space-y-1">
              <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Management
              </p>
              {secondaryNavItems.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className="w-full flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition"
                  >
                    <Icon className="w-3.5 h-3.5 text-slate-400" />
                    <span>{item.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Bottom: User Card & Sign Out */}
<div className="pt-4 border-t border-slate-100">

  {/* User Card */}
  <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 mb-3">
    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-teal-600 to-emerald-500 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
      {initials}
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-xs font-bold text-slate-800 truncate">
        {displayName}
      </p>
      <p className="text-[10px] text-slate-500 truncate">
        {displayEmail}
      </p>
    </div>
  </div>

  {/* Logout Button */}
  <button
    type="button"
    onClick={handleLogout}
    className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition active:scale-[0.99]"
  >
    <LogOut className="w-3.5 h-3.5" />
    <span>Sign Out</span>
  </button>

</div>
        </aside>
      </>
    )
  }

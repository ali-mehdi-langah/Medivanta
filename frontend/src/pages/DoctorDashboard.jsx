import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Stethoscope,
  Calendar,
  Users,
  Clock,
  LogOut,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FileText,
  UserCheck,
} from 'lucide-react'
import medivantaLogo from '../assets/medivanta-logo.png'
import { fetchDoctorDashboard } from '../services/api'

export default function DoctorDashboard() {
  const navigate = useNavigate()
    const [doctor, setDoctor] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await fetchDoctorDashboard()

        setDoctor(data.doctor)
        setAppointments(data.appointments)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-100 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/doctor/dashboard" className="flex items-center gap-2.5">
            <img
              src={medivantaLogo}
              alt="Medivanta"
              className="h-8 w-auto object-contain"
            />
            <div>
              <span className="font-bold text-slate-900 tracking-tight block leading-none">
                Medivanta
              </span>
              <span className="text-[10px] uppercase tracking-wider text-teal-600 font-bold">
                Doctor Portal
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-teal-200 text-teal-700 bg-teal-50 hover:bg-teal-100 text-xs font-semibold transition"
          >
            <span>View Hospital Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
        {/* Welcome Doctor Banner */}
        <div className="bg-gradient-to-r from-teal-800 to-teal-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-teal-950/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-200 text-xs font-semibold border border-teal-400/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Physician on Active Duty
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {doctor?.full_name || 'Doctor'}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Here is your clinical schedule, patient consultations, and diagnostic queue for today.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-teal-600/50 flex items-center justify-center text-teal-200">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-300">Department</p>
              <p className="text-sm font-bold text-white">{doctor?.specialization || 'Not specified'}</p>
            </div>
          </div>
        </div>
{/* Doctor Stat Cards */}
<div className="grid grid-cols-1 gap-4 sm:gap-6">
  <button
    type="button"
    onClick={() =>
      document.getElementById('scheduled-consultations')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
    className="w-full text-left bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center justify-between hover:shadow-md hover:border-teal-200 transition-all cursor-pointer"
  >
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Today's Consultations
      </p>
      <h3 className="text-2xl font-black text-slate-800 mt-1">
        View Appointments
      </h3>
      <p className="text-[11px] text-teal-600 mt-1 font-medium">
        Click to view your scheduled consultations
      </p>
    </div>

    <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
      <Calendar className="w-5 h-5" />
    </div>
  </button>
</div>

       {/* Doctor Consultation Schedule */}
<div
  id="scheduled-consultations"
  className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6"
>

  <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
    <div>
      <h2 className="text-base font-bold text-slate-900 tracking-tight">
        Scheduled Consultations
      </h2>
      <p className="text-xs text-slate-500 mt-0.5">
        Your clinical appointment queue
      </p>
    </div>

    <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg">
      My Appointments
    </span>
  </div>

  <div className="divide-y divide-slate-100">

    {loading ? (
      <p className="py-6 text-center text-sm text-slate-500">
        Loading appointments...
      </p>
    ) : error ? (
      <p className="py-6 text-center text-sm text-red-500">
        {error}
      </p>
    ) : appointments.length === 0 ? (
      <p className="py-6 text-center text-sm text-slate-500">
        No appointments found.
      </p>
    ) : (
      appointments.map((p) => (
        <div
          key={p.appointment_id}
          className="py-3.5 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">

            <div className="w-9 h-9 rounded-full bg-teal-100 text-teal-800 font-bold text-xs flex items-center justify-center">
              {p.patient_name?.charAt(0) || 'P'}
            </div>

            <div>
              <p className="text-xs sm:text-sm font-semibold text-slate-800">
                {p.patient_name}
              </p>
             <p className="text-[11px] text-slate-400">
  Appointment #{p.appointment_id} •{' '}
  {new Date(p.appointment_date).toLocaleDateString()}
</p>
  </div>

          </div>

          <div className="flex items-center gap-4">

            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{p.appointment_time}</span>
            </div>

            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full border bg-teal-50 text-teal-700 border-teal-200">
              {p.status}
            </span>

          </div>
        </div>
      ))
    )}

  </div>
</div>
      </main>
    </div>
  )
}

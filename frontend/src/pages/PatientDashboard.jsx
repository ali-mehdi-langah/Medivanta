import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User,
  CalendarPlus,
  Stethoscope,
  Clock,
  LogOut,
  ArrowRight,
  ShieldCheck,
  Calendar,
  Search,
} from 'lucide-react'
import medivantaLogo from '../assets/medivanta-logo.png'
import {
  fetchDoctors,
  fetchMyAppointments,
  bookPatientAppointment,
} from '../services/api'


export default function PatientDashboard() {
  const savedUser =
  localStorage.getItem('medivanta_user') ||
  sessionStorage.getItem('medivanta_user')

const user = savedUser ? JSON.parse(savedUser) : null
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [appointments, setAppointments] = useState([])
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [isBooking, setIsBooking] = useState(false)
  const [bookingData, setBookingData] = useState({
  doctor_id: '',
  appointment_date: '',
  appointment_time: '',
})
  const [notification, setNotification] = useState(null)
  useEffect(() => {
    fetchDoctors()
      .then((data) => {
        if (Array.isArray(data)) setDoctors(data)
      })
      .catch((error) => {
        console.error('Failed to load doctors:', error)
       setDoctors([])
      })
  }, [])
    // Load logged-in patient's appointments
  useEffect(() => {
    fetchMyAppointments()
      .then((data) => {
        setAppointments(Array.isArray(data) ? data : [])
      })
      .catch((error) => {
        console.error('Failed to load appointments:', error)
      })
  }, [])
  useEffect(() => {
  if (!notification) return

  const timer = setTimeout(() => {
    setNotification(null)
  }, 3500)

  return () => clearTimeout(timer)
}, [notification])

  const handleBookAppointment = async (e) => {
  e.preventDefault()

  if (
    !bookingData.doctor_id ||
    !bookingData.appointment_date ||
    !bookingData.appointment_time
  ) {
    setNotification({
  type: 'error',
  message: 'Please fill in all appointment details.',
})
    return
  }

  setIsBooking(true)

  try {
    await bookPatientAppointment({
      doctor_id: Number(bookingData.doctor_id),
      appointment_date: bookingData.appointment_date,
      appointment_time: bookingData.appointment_time,
    })

   setNotification({
  type: 'success',
  message: 'Appointment booked successfully!',
})

    setBookingData({
      doctor_id: '',
      appointment_date: '',
      appointment_time: '',
    })

    setIsBookingOpen(false)

    const updatedAppointments = await fetchMyAppointments()
    setAppointments(updatedAppointments)

  } catch (error) {
    setNotification({
  type: 'error',
  message: error.message,
})
  } finally {
    setIsBooking(false)
  }
}

  const filteredDoctors = doctors.filter((doc) => {
    const term = searchTerm.toLowerCase()
    return (
      (doc.full_name || '').toLowerCase().includes(term) ||
      (doc.specialization || '').toLowerCase().includes(term)
    )
  })

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Toast Notification */}
{notification && (
  <div
    className={`fixed top-5 right-5 z-[100] flex items-center gap-3 px-5 py-4 rounded-xl shadow-lg border ${
      notification.type === 'success'
        ? 'bg-white border-teal-200 text-teal-800'
        : 'bg-white border-rose-200 text-rose-700'
    }`}
  >
    <span className="text-sm font-semibold">
      {notification.type === 'success' ? '✓' : '⚠'}
    </span>

    <p className="text-sm font-medium">
      {notification.message}
    </p>
  </div>
)}
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-100 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/patient/dashboard" className="flex items-center gap-2.5">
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
                Patient Portal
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
        {/* Welcome Patient Hero */}
        <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-teal-900/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-200 text-xs font-semibold border border-teal-400/20">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Verified Patient Profile
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
             Hello, {user?.full_name || 'Patient'}!
            </h1>
            <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
              Find qualified hospital specialists, schedule clinical appointments, and manage your medical consultations.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsBookingOpen(true)}
            className="px-5 py-3 rounded-2xl bg-white text-teal-800 hover:bg-teal-50 font-bold text-sm shadow-md transition active:scale-[0.99] flex items-center gap-2 shrink-0"
          >
            <CalendarPlus className="w-4 h-4 text-teal-700" />
            <span>Book New Appointment</span>
          </button>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <button
          type="button"
          onClick={() =>
          document.getElementById('my-appointments')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
    })
  }
          className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4 text-left hover:shadow-md hover:border-teal-200 transition cursor-pointer"
>
         <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
        <Calendar className="w-6 h-6" />
  </div>
  

  <div>
    <p className="text-xs font-bold text-slate-800">
      My Appointments
    </p>
    <p className="text-[11px] text-slate-400 mt-0.5">
      {appointments.length} booked appointment(s)
    </p>
  </div>
</button>


       <button
  type="button"
  onClick={() =>
    document.getElementById('hospital-specialists')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }
  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4 text-left hover:shadow-md hover:border-teal-200 transition cursor-pointer"
>
  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
    <Stethoscope className="w-6 h-6" />
  </div>

  <div>
    <p className="text-xs font-bold text-slate-800">
      Hospital Specialists
    </p>
    <p className="text-[11px] text-slate-400 mt-0.5">
      {doctors.length} doctors on duty
    </p>
  </div>
</button>

         <button
  type="button"
  onClick={() =>
    document.getElementById('health-records')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }
  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex items-center gap-4 text-left hover:shadow-md hover:border-teal-200 transition cursor-pointer"
>
  <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
    <User className="w-6 h-6" />
  </div>

  <div>
    <p className="text-xs font-bold text-slate-800">
      Health Records
    </p>
    <p className="text-[11px] text-slate-400 mt-0.5">
      Digital clinical history
    </p>
  </div>
</button>
        </div>
           <div className="relative w-full sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search specialist or dept..."
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>

        {/* Browse Doctors Section (Role Rule 1: Can browse doctors and book appointments) */}
        <div 
        id="hospital-specialists"
        className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Available Doctors & Specialists
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Browse medical specialists and schedule your consultation
              </p>
            </div>

          </div>

          {/* Doctor Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {filteredDoctors.map((doc, idx) => (
              <div
                key={doc.doctor_id || idx}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-md transition duration-150 flex flex-col justify-between"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    MD
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-800">
                      {doc.full_name || 'Medical Specialist'}
                    </h3>
                    <p className="text-[11px] text-teal-700 font-medium">
                      {doc.specialization || 'Clinical Department'}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">
                    Available Today
                  </span>
                  <button
                    type="button"
                      onClick={() => {
                     setBookingData({
                       doctor_id: String(doc.doctor_id),
                      appointment_date: '',
                      appointment_time: '',
                        })
                       setIsBookingOpen(true)
                        }}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-800 hover:underline"
                  >
                    Book Now &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Health Records Section */}
<div
  id="health-records"
  className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6"
>
  <div className="flex items-center gap-3 mb-3">
    <User className="w-6 h-6 text-teal-700" />
    <h2 className="text-base font-bold text-slate-900">
      Health Records
    </h2>
  </div>

  <p className="text-sm text-slate-500">
    Your digital medical records will be available here.
  </p>

  <p className="text-xs text-slate-400 mt-2">
    Health records management is coming soon.
  </p>
</div>
        {/* My Appointments Section */}
<div
  id="my-appointments"
  className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4"
>
  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
    <div>
      <h2 className="text-base font-bold text-slate-900">
        My Appointments
      </h2>
      <p className="text-xs text-slate-500 mt-1">
        View your booked consultations
      </p>
    </div>

    <span className="bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-xs font-bold">
      {appointments.length} Total
    </span>
  </div>

  {appointments.length === 0 ? (
    <p className="text-sm text-slate-400 text-center py-8">
      You haven't booked any appointments yet.
    </p>
  ) : (
    <div className="space-y-3">
      {appointments.map((appointment) => (
        <div
          key={appointment.appointment_id}
          className="border border-slate-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div>
            <h3 className="font-bold text-sm text-slate-800">
              {appointment.doctor_name || appointment.full_name}
            </h3>

            <p className="text-xs text-teal-700 mt-1">
              {appointment.specialization || 'Medical Specialist'}
            </p>

            <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-500">
              <span>
                <Calendar className="w-3.5 h-3.5 inline mr-1" />
                {String(appointment.appointment_date).slice(0, 10)}
              </span>

              <span>
                <Clock className="w-3.5 h-3.5 inline mr-1" />
                {appointment.appointment_time}
              </span>
            </div>
          </div>

          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-teal-50 text-teal-700 w-fit">
            {appointment.status}
          </span>
        </div>
      ))}
    </div>
  )}
</div>
      </main>
            {/* Patient Booking Modal */}
      {isBookingOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">

            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900">
                Book Appointment
              </h2>

              <button
                type="button"
                onClick={() => setIsBookingOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-xl"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleBookAppointment} className="space-y-4">

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Select Doctor
                </label>

                <select
                  value={bookingData.doctor_id}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      doctor_id: e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm"
                  required
                >
                  <option value="">Choose a doctor</option>

                  {doctors.map((doc) => (
                    <option key={doc.doctor_id} value={doc.doctor_id}>
                      {doc.full_name} - {doc.specialization}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Appointment Date
                </label>

                <input
                  type="date"
                  min={new Date().toLocaleDateString('en-CA', {
                    timeZone: 'Asia/Karachi',
                  })}
                  value={bookingData.appointment_date}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      appointment_date: e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">
                  Appointment Time
                </label>

                <input
                  type="time"
                  value={bookingData.appointment_time}
                  onChange={(e) =>
                    setBookingData({
                      ...bookingData,
                      appointment_time: e.target.value,
                    })
                  }
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isBooking}
                className="w-full bg-teal-700 hover:bg-teal-800 text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60"
              >
                {isBooking ? 'Booking...' : 'Confirm Appointment'}
              </button>

            </form>
          </div>
        </div>
      )}
    </div>
  )
}

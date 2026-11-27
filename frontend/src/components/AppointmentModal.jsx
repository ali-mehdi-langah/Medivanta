import React, { useState, useEffect } from 'react'
import {
  X,
  User,
  Stethoscope,
  Calendar,
  Clock,
  AlertCircle,
  Loader2,
  CalendarPlus,
  Edit3,
} from 'lucide-react'

export default function AppointmentModal({
  isOpen,
  onClose,
  onSave,
  appointment = null,
  patients = [],
  doctors = [],
}) {
  const isEdit = Boolean(appointment && appointment.appointment_id)

  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    status: 'Scheduled',
  })

  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  // Convert appointment date into YYYY-MM-DD for the date input.
  const formatDate = (value) => {
    if (!value) return ''

    if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
      return String(value)
    }

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return ''

    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Karachi',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date)
  }

  useEffect(() => {
    if (appointment) {
      setFormData({
        patient_id: appointment.patient_id || '',
        doctor_id: appointment.doctor_id || '',
        appointment_date: formatDate(appointment.appointment_date),
        appointment_time: appointment.appointment_time
          ? String(appointment.appointment_time).slice(0, 5)
          : '',
        status: appointment.status || 'Scheduled',
      })
    } else {
      setFormData({
        patient_id: '',
        doctor_id: '',
        appointment_date: '',
        appointment_time: '',
        status: 'Scheduled',
      })
    }

    setErrors({})
    setSubmitError(null)
  }, [appointment, isOpen])

  if (!isOpen) return null

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }

    if (submitError) {
      setSubmitError(null)
    }
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.patient_id) {
      newErrors.patient_id = 'Please select a patient.'
    }

    if (!formData.doctor_id) {
      newErrors.doctor_id = 'Please select a doctor.'
    }

    if (!formData.appointment_date) {
      newErrors.appointment_date = 'Appointment date is required.'
    }

    if (!formData.appointment_time) {
      newErrors.appointment_time = 'Appointment time is required.'
    }

    if (!formData.status) {
      newErrors.status = 'Please select an appointment status.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validate()) return

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      await onSave({
        patient_id: Number(formData.patient_id),
        doctor_id: Number(formData.doctor_id),
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time,
        status: formData.status,
      })

      onClose()
    } catch (err) {
      setSubmitError(
        err.message || 'Failed to save appointment. Please check your backend connection.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass = (field) =>
    `w-full px-4 py-2.5 bg-slate-50 border text-slate-900 text-sm rounded-xl transition focus:bg-white focus:outline-none focus:ring-2 ${
      errors[field]
        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
        : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
    }`

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden animate-fadeIn"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-teal-50/50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
              {isEdit ? (
                <Edit3 className="w-5 h-5" />
              ) : (
                <CalendarPlus className="w-5 h-5" />
              )}
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                {isEdit ? 'Edit Appointment' : 'Schedule New Appointment'}
              </h3>

              <p className="text-xs text-slate-500">
                {isEdit
                  ? `Update Appointment #${appointment.appointment_id}`
                  : 'Add a new patient appointment'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition disabled:opacity-50"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Server Error */}
        {submitError && (
          <div className="mx-6 mt-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{submitError}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>

          {/* Patient Selection */}
          <div>
            <label
              htmlFor="patient_id"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Select Patient *
            </label>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>

              <select
                id="patient_id"
                name="patient_id"
                value={formData.patient_id}
                onChange={handleChange}
                className={`${inputClass('patient_id')} pl-10`}
              >
                <option value="">Choose a patient</option>

                {patients.map((patient) => (
                  <option
                    key={patient.patient_id}
                    value={patient.patient_id}
                  >
                    {patient.full_name} (ID: {patient.patient_id})
                  </option>
                ))}
              </select>
            </div>

            {errors.patient_id && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.patient_id}
              </p>
            )}
          </div>

          {/* Doctor Selection */}
          <div>
            <label
              htmlFor="doctor_id"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Select Doctor *
            </label>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Stethoscope className="w-4 h-4" />
              </div>

              <select
                id="doctor_id"
                name="doctor_id"
                value={formData.doctor_id}
                onChange={handleChange}
                className={`${inputClass('doctor_id')} pl-10`}
              >
                <option value="">Choose a doctor</option>

                {doctors.map((doctor) => (
                  <option
                    key={doctor.doctor_id}
                    value={doctor.doctor_id}
                  >
                    {doctor.full_name} - {doctor.specialization}
                  </option>
                ))}
              </select>
            </div>

            {errors.doctor_id && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.doctor_id}
              </p>
            )}
          </div>

          {/* Appointment Date */}
          <div>
            <label
              htmlFor="appointment_date"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Appointment Date *
            </label>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Calendar className="w-4 h-4" />
              </div>

              <input
                id="appointment_date"
                name="appointment_date"
                type="date"
                value={formData.appointment_date}
                onChange={handleChange}
                className={`${inputClass('appointment_date')} pl-10`}
              />
            </div>

            {errors.appointment_date && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.appointment_date}
              </p>
            )}
          </div>

          {/* Appointment Time */}
          <div>
            <label
              htmlFor="appointment_time"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Appointment Time *
            </label>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Clock className="w-4 h-4" />
              </div>

              <input
                id="appointment_time"
                name="appointment_time"
                type="time"
                value={formData.appointment_time}
                onChange={handleChange}
                className={`${inputClass('appointment_time')} pl-10`}
              />
            </div>

            {errors.appointment_time && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.appointment_time}
              </p>
            )}
          </div>

          {/* Status */}
          <div>
            <label
              htmlFor="status"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Appointment Status *
            </label>

            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className={inputClass('status')}
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold shadow-md shadow-teal-700/20 transition active:scale-[0.99] disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{isEdit ? 'Update Appointment' : 'Save Appointment'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
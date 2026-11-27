import React, { useState, useEffect } from 'react'
import {
  X,
  User,
  Stethoscope,
  Phone,
  AlertCircle,
  Loader2,
  UserPlus,
  Edit3,
} from 'lucide-react'

export default function DoctorModal({
  isOpen,
  onClose,
  onSave,
  doctor = null,
}) {
  const isEdit = Boolean(doctor && doctor.doctor_id)

  const [formData, setFormData] = useState({
    full_name: '',
    specialization: '',
    phone: '',
  })

  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  const commonSpecializations = [
    'Cardiology',
    'Pediatrics',
    'Neurology',
    'Orthopedics',
    'General Medicine',
    'Dermatology',
    'Oncology',
    'Gynecology',
    'Radiology',
  ]

  useEffect(() => {
    if (doctor) {
      setFormData({
        full_name: doctor.full_name || '',
        specialization: doctor.specialization || '',
        phone: doctor.phone || '',
      })
    } else {
      setFormData({
        full_name: '',
        specialization: '',
        phone: '',
      })
    }
    setErrors({})
    setSubmitError(null)
  }, [doctor, isOpen])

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

  const handleSelectSpecialization = (spec) => {
    setFormData((prev) => ({ ...prev, specialization: spec }))
    if (errors.specialization) {
      setErrors((prev) => ({ ...prev, specialization: '' }))
    }
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Doctor full name is required.'
    } else if (formData.full_name.trim().length < 2) {
      newErrors.full_name = 'Full name must be at least 2 characters.'
    }

    if (!formData.specialization.trim()) {
      newErrors.specialization = 'Medical specialization is required.'
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Contact phone number is required.'
    } else if (formData.phone.trim().length < 7) {
      newErrors.phone = 'Please enter a valid phone number.'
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
        full_name: formData.full_name.trim(),
        specialization: formData.specialization.trim(),
        phone: formData.phone.trim(),
      })
      onClose()
    } catch (err) {
      setSubmitError(err.message || 'Failed to save doctor record. Please check your backend connection.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      {/* Modal Dialog */}
      <div
        className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden animate-fadeIn"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-teal-50/50 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
              {isEdit ? <Edit3 className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                {isEdit ? 'Edit Doctor Record' : 'Register New Doctor'}
              </h3>
              <p className="text-xs text-slate-500">
                {isEdit
                  ? `Update details for Doctor ID #${doctor.doctor_id}`
                  : 'Add a new medical specialist to hospital roster'}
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

        {/* Server error banner */}
        {submitError && (
          <div className="mx-6 mt-5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{submitError}</p>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {/* Full Name */}
          <div>
            <label
              htmlFor="full_name"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Doctor Full Name *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                id="full_name"
                name="full_name"
                type="text"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="e.g. Dr. Michael Chen"
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border text-slate-900 text-sm rounded-xl transition focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.full_name
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
                }`}
              />
            </div>
            {errors.full_name && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errors.full_name}
              </p>
            )}
          </div>

          {/* Specialization */}
          <div>
            <label
              htmlFor="specialization"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Medical Specialization *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Stethoscope className="w-4 h-4" />
              </div>
              <input
                id="specialization"
                name="specialization"
                type="text"
                value={formData.specialization}
                onChange={handleChange}
                placeholder="e.g. Cardiology"
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border text-slate-900 text-sm rounded-xl transition focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.specialization
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
                }`}
              />
            </div>

            {/* Quick Specialization Tags */}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {commonSpecializations.map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => handleSelectSpecialization(spec)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                    formData.specialization === spec
                      ? 'bg-teal-50 border-teal-500 text-teal-800 font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {spec}
                </button>
              ))}
            </div>

            {errors.specialization && (
              <p className="mt-1.5 text-xs text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errors.specialization}
              </p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label
              htmlFor="phone"
              className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Contact Phone Number *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Phone className="w-4 h-4" />
              </div>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. +1 (555) 234-5678"
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border text-slate-900 text-sm rounded-xl transition focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.phone
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                    : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
                }`}
              />
            </div>
            {errors.phone && (
              <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                {errors.phone}
              </p>
            )}
          </div>

          {/* Modal Actions */}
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
                <span>{isEdit ? 'Update Doctor' : 'Save Doctor'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Stethoscope,
  Shield,
  Info,
} from 'lucide-react'
import AuthLayout from '../components/AuthLayout'

export default function Signup() {
  const navigate = useNavigate()

const [formData, setFormData] = useState({
  fullName: '',
  email: '',
  accountType: 'Patient',
  specialization: '',
  phone: '',
  password: '',
  confirmPassword: '',
})

  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [statusMessage, setStatusMessage] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    // Clear field-specific error as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (statusMessage) {
      setStatusMessage(null)
    }
  }

  // Handle Account Type selection
  const handleAccountTypeSelect = (type) => {
    setFormData((prev) => ({
      ...prev,
      accountType: type,
    }))
    if (errors.accountType) {
      setErrors((prev) => ({ ...prev, accountType: '' }))
    }
    if (statusMessage) {
      setStatusMessage(null)
    }
  }

  // Validate form fields
  const validate = () => {
    const newErrors = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full Name is required.'
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Full Name must be at least 2 characters.'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.'
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.'
    }

    if (!formData.accountType) {
      newErrors.accountType = 'Please select an Account Type.'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required.'
   } else if (
  formData.password.length <
  (formData.accountType === 'Doctor' ? 8 : 6)
) {
  newErrors.password = `Password must be at least ${
    formData.accountType === 'Doctor' ? 8 : 6
  } characters long.`
}

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm Password is required.'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.'
    }
if (formData.accountType === 'Doctor') {
  if (!formData.specialization.trim()) {
    newErrors.specialization = 'Specialization is required.'
  }

  if (!formData.phone.trim()) {
    newErrors.phone = 'Phone number is required.'
  }
}
setErrors(newErrors)
return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

  const isValid = validate()

if (!isValid) return

  // Staff accounts can only be created by Admin
  if (formData.accountType === 'Staff') {
    setStatusMessage({
      type: 'approval_required',
      title: 'Registration Not Allowed',
      text: 'Staff accounts can only be created by an administrator.',
    })
    return
  }

  try {
    setIsLoading(true)
    setStatusMessage(null)

    let endpoint = ''
    let requestBody = {}

    if (formData.accountType === 'Patient') {
      endpoint = 'http://localhost:5000/api/signup'

      requestBody = {
        full_name: formData.fullName,
        email: formData.email,
        password: formData.password,
      }
    } else if (formData.accountType === 'Doctor') {
      endpoint = 'http://localhost:5000/api/doctor/register'

      requestBody = {
        full_name: formData.fullName,
        email: formData.email,
        password: formData.password,
        specialization: formData.specialization,
        phone: formData.phone,
      }
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Registration failed.')
    }

    localStorage.setItem(
      'medivanta_registered_role',
      formData.accountType
    )

    localStorage.setItem(
      'medivanta_user_role',
      formData.accountType
    )

    if (formData.accountType === 'Patient') {
      setStatusMessage({
        type: 'success',
        title: 'Registration Successful!',
        text: 'Your patient account has been created. You can now log in.',
      })
    } else {
      setStatusMessage({
        type: 'approval_required',
        title: 'Registration Submitted!',
        text: 'Your doctor registration request has been submitted successfully. Please wait for Admin approval before logging in.',
      })
    }

    } catch (error) {
    setStatusMessage({
      type: 'approval_required',
      title: 'Registration Failed',
      text: error.message,
    })
  } finally {
    setIsLoading(false)
  }
}
  // Role info guide text
  const getRoleGuide = () => {
    switch (formData.accountType) {
      case 'Patient':
        return {
          title: 'Patient Account',
          desc: 'Instant registration. You can browse hospital specialists, book clinical appointments, and manage medical visits.',
          badge: 'Immediate Access',
          badgeColor: 'bg-emerald-100 text-emerald-800',
        }
      case 'Staff':
        return {
          title: 'Hospital Staff Account',
          desc: 'Staff accounts can access the hospital management dashboard once approved by an administrator.',
          badge: 'Admin Approval Required',
          badgeColor: 'bg-amber-100 text-amber-800',
        }
      case 'Doctor':
        return {
          title: 'Doctor / Specialist Account',
          desc: 'Doctors can access their dedicated Doctor Dashboard and patient roster once verified by administration.',
          badge: 'Admin Verification Required',
          badgeColor: 'bg-teal-100 text-teal-800',
        }
      default:
        return null
    }
  }

  const roleGuide = getRoleGuide()

  return (
    <AuthLayout
      title="Create an Account"
      subtitle="Register your Medivanta healthcare account to get started."
    >
      {/* Feedback Alert */}
      {statusMessage && (
        <div
          className={`mb-4 p-4 rounded-2xl border text-sm animate-fadeIn ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          <div className="flex items-start gap-3">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p className="font-bold">{statusMessage.title}</p>
              <p className="text-xs mt-1 leading-relaxed">{statusMessage.text}</p>
              <div className="mt-3">
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="px-3.5 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-xs transition"
                >
                  Proceed to Login
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        {/* Full Name Field */}
        <div>
          <label
            htmlFor="fullName"
            className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
          >
            Full Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <User className="w-4 h-4" />
            </div>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="e.g. Sarah Johnson"
              className={`w-full pl-10 pr-4 py-2 bg-slate-50 border text-slate-900 text-sm rounded-xl transition duration-150 focus:bg-white focus:outline-none focus:ring-2 ${
                errors.fullName
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
              }`}
            />
          </div>
          {errors.fullName && (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.fullName}
            </p>
          )}
        </div>

        {/* Email Field */}
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
          >
            Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Mail className="w-4 h-4" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="user@hospital.com"
              className={`w-full pl-10 pr-4 py-2 bg-slate-50 border text-slate-900 text-sm rounded-xl transition duration-150 focus:bg-white focus:outline-none focus:ring-2 ${
                errors.email
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
              }`}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.email}
            </p>
          )}
        </div>

        {/* Doctor-specific fields */}
{formData.accountType === 'Doctor' && (
  <>
    <div>
      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
        Specialization
      </label>

      <input
        type="text"
        name="specialization"
        value={formData.specialization}
        onChange={handleChange}
        placeholder="e.g. Cardiology"
        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
      />
    </div>

    <div>
      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
        Phone Number
      </label>

      <input
        type="tel"
        name="phone"
        value={formData.phone}
        onChange={handleChange}
        placeholder="e.g. 03001234567"
        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
      />
    </div>
  </>
)}

        {/* Account Type Selector (Patient, Staff, Doctor) */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Account Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { type: 'Patient', label: 'Patient', icon: User },
              { type: 'Staff', label: 'Staff', icon: Shield },
              { type: 'Doctor', label: 'Doctor', icon: Stethoscope },
            ].map((role) => {
              const Icon = role.icon
              const isSelected = formData.accountType === role.type

              return (
                <button
                  key={role.type}
                  type="button"
                  onClick={() => handleAccountTypeSelect(role.type)}
                  className={`py-2.5 px-2 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition duration-150 ${
                    isSelected
                      ? 'border-teal-600 bg-teal-50 text-teal-800 ring-2 ring-teal-500/20 font-bold shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isSelected ? 'text-teal-700' : 'text-slate-400'
                    }`}
                  />
                  <span className="text-xs">{role.label}</span>
                </button>
              )
            })}
          </div>

          {/* Role Guideline Notice */}
          {roleGuide && (
            <div className="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-teal-600" />
                  {roleGuide.title}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${roleGuide.badgeColor}`}
                >
                  {roleGuide.badge}
                </span>
              </div>
              <p className="text-slate-500">{roleGuide.desc}</p>
            </div>
          )}

          {errors.accountType && (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.accountType}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div>
          <label
            htmlFor="password"
            className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Lock className="w-4 h-4" />
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password (min 6 characters)"
              className={`w-full pl-10 pr-11 py-2 bg-slate-50 border text-slate-900 text-sm rounded-xl transition duration-150 focus:bg-white focus:outline-none focus:ring-2 ${
                errors.password
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.password}
            </p>
          )}
        </div>

        {/* Confirm Password Field */}
        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
          >
            Confirm Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              className={`w-full pl-10 pr-11 py-2 bg-slate-50 border text-slate-900 text-sm rounded-xl transition duration-150 focus:bg-white focus:outline-none focus:ring-2 ${
                errors.confirmPassword
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-teal-500 focus:ring-teal-500/20'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition"
              aria-label={
                showConfirmPassword
                  ? 'Hide confirm password'
                  : 'Show confirm password'
              }
            >
              {showConfirmPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-rose-500 flex items-center gap-1 font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {errors.confirmPassword}
            </p>
          )}
        </div>

        {/* Signup Button */}
<button
  type="submit"
  disabled={isLoading}
  className="w-full mt-3 py-3 px-4 rounded-xl text-white font-semibold text-sm bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 shadow-md shadow-teal-700/20 hover:shadow-lg hover:shadow-teal-700/30 active:scale-[0.99] transition duration-150 focus:outline-none focus:ring-2 focus:ring-teal-500/40 disabled:opacity-60 disabled:cursor-not-allowed"
>
  {isLoading ? 'Submitting...' : `Sign Up as ${formData.accountType}`}
</button>

        {/* Link to Login */}
        <p className="text-center text-xs text-slate-500 pt-3">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-bold text-teal-600 hover:text-teal-700 hover:underline transition"
          >
            Log in here
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

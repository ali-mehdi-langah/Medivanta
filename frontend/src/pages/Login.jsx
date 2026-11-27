import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  AlertCircle,
  CheckCircle2,
  User,
  Shield,
  Stethoscope,
} from 'lucide-react'
import AuthLayout from '../components/AuthLayout'

export default function Login() {
  const navigate = useNavigate()

  // Pre-load role if registered recently, else default to Staff
  const savedRole = localStorage.getItem('medivanta_user_role') || 'Staff'

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: savedRole, // 'Staff', 'Doctor', 'Patient'
    rememberMe: false,
  })

  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [statusMessage, setStatusMessage] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))

    // Clear field-specific error as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (statusMessage) {
      setStatusMessage(null)
    }
  }

  const handleRoleSelect = (selectedRole) => {
    setFormData((prev) => ({ ...prev, role: selectedRole }))
    try {
      localStorage.setItem('medivanta_user_role', selectedRole)
    } catch {
      // Ignore if localStorage unavailable
    }
  }

  // Validate form fields
  const validate = () => {
    const newErrors = {}
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.'
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required.'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

 const handleSubmit = async (e) => {
  e.preventDefault()

  if (!validate()) return

  try {
    setIsLoading(true)
    setStatusMessage(null)

    const response = await fetch('http://localhost:5000/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: formData.email,
        password: formData.password,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Login failed.')
    }

    const actualRole = data.user.role.toLowerCase()
    const selectedRole = formData.role.toLowerCase()

    if (
      (selectedRole === 'patient' && actualRole !== 'patient') ||
      (selectedRole === 'doctor' && actualRole !== 'doctor') ||
      (selectedRole === 'staff' &&
        !['staff', 'admin'].includes(actualRole))
    ) {
      throw new Error('Your account does not match the selected role.')
    }

    // Save authentication information
    const storage = formData.rememberMe ? localStorage : sessionStorage

    storage.setItem('medivanta_token', data.token)
    storage.setItem('medivanta_user', JSON.stringify(data.user))

    setStatusMessage({
      text: 'Login successful! Redirecting...',
    })

    // Redirect according to actual database role
    if (actualRole === 'patient') {
      navigate('/patient/dashboard')
    } else if (actualRole === 'doctor') {
      navigate('/doctor/dashboard')
    } else if (actualRole === 'admin') {
      navigate('/admin/dashboard')
    } else {
      navigate('/dashboard')
    }

  } catch (error) {
    alert(error.message)
  } finally {
    setIsLoading(false)
  }
}

  return (
    <AuthLayout
      title="Welcome Back!"
      subtitle="Log in to access your Medivanta healthcare portal."
    >
      {/* Feedback Alert */}
      {statusMessage && (
        <div className="mb-5 p-3.5 rounded-xl bg-teal-50 border border-teal-200 flex items-start gap-3 text-teal-800 text-sm animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <p>{statusMessage.text}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Role Selection Tabs */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Login As
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { type: 'Staff', label: 'Staff / Admin', icon: Shield },
              { type: 'Doctor', label: 'Doctor', icon: Stethoscope },
              { type: 'Patient', label: 'Patient', icon: User },
            ].map((r) => {
              const Icon = r.icon
              const isSelected = formData.role === r.type

              return (
                <button
                  key={r.type}
                  type="button"
                  onClick={() => handleRoleSelect(r.type)}
                  className={`py-2 px-2 rounded-xl border text-center flex items-center justify-center gap-1.5 transition text-xs font-semibold ${
                    isSelected
                      ? 'border-teal-600 bg-teal-50 text-teal-800 ring-2 ring-teal-500/20 shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isSelected ? 'text-teal-700' : 'text-slate-400'
                    }`}
                  />
                  <span>{r.label}</span>
                </button>
              )
            })}
          </div>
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
              placeholder={
                formData.role === 'Patient'
                  ? 'patient@gmail.com'
                  : formData.role === 'Doctor'
                  ? 'doctor@medivanta.com'
                  : 'staff@medivanta.com'
              }
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border text-slate-900 text-sm rounded-xl transition duration-150 focus:bg-white focus:outline-none focus:ring-2 ${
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
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className={`w-full pl-10 pr-11 py-2.5 bg-slate-50 border text-slate-900 text-sm rounded-xl transition duration-150 focus:bg-white focus:outline-none focus:ring-2 ${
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

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              className="w-4 h-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500 focus:ring-offset-0 cursor-pointer accent-teal-600"
            />
            <span className="text-xs text-slate-600 font-medium">
              Remember me
            </span>
          </label>

          <a
            href="#forgot"
            onClick={(e) => {
              e.preventDefault()
              alert(
                'Password reset functionality will be enabled when the auth service is connected.'
              )
            }}
            className="text-xs font-semibold text-teal-600 hover:text-teal-700 transition"
          >
            Forgot Password?
          </a>
        </div>

        {/* Login Button */}
      <button
        type="submit"
        disabled={isLoading}
        className={`w-full mt-2 py-3 px-4 rounded-xl text-white font-semibold text-sm bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 shadow-md shadow-teal-700/20 hover:shadow-lg hover:shadow-teal-700/30 active:scale-[0.99] transition duration-150 focus:outline-none focus:ring-2 focus:ring-teal-500/40 ${
        isLoading ? 'opacity-70 cursor-not-allowed' : ''
  }`}
>
  {isLoading ? 'Logging in...' : `Login as ${formData.role}`}
</button>

        {/* Divider as in reference design */}
        <div className="relative my-4 flex items-center justify-center">
          <div className="w-full border-t border-slate-200"></div>
          <span className="absolute bg-white px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            Or continue with
          </span>
        </div>

        {/* Single Sign-on / Google Option */}
        <button
          type="button"
          onClick={() =>
            alert(
              'Single Sign-On will be activated with institutional hospital credentials.'
            )
          }
          className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2.5 shadow-sm transition"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Hospital Google Workspace
        </button>

        {/* Link to Signup */}
        <p className="text-center text-xs text-slate-500 pt-2">
          Don't have an account?{' '}
          <Link
            to="/signup"
            className="font-bold text-teal-600 hover:text-teal-700 hover:underline transition"
          >
            Sign up here
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}

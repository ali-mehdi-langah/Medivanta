import React from 'react'
import medivantaLogo from '../assets/medivanta-logo.png'
import hospitalBg from '../assets/img.jpg'

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="relative min-h-screen w-full flex items-center px-4 py-6 sm:px-6 lg:px-10 font-sans overflow-x-hidden">

      {/* Full-screen Hospital Background */}
      <img
        src={hospitalBg}
        alt="Hospital background"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      {/* Top-left Branding */}
<div className="absolute top-6 left-6 lg:top-8 lg:left-10 z-50 hidden lg:flex items-center gap-5">

  <div className="flex items-center gap-3">
    <img
      src={medivantaLogo}
      alt="Medivanta"
      className="h-11 w-auto object-contain bg-white/95 rounded-xl p-1.5"
    />

    <div>
      <h2 className="text-xl font-semibold tracking-tight text-white">
        Medivanta
      </h2>
      <p className="text-[9px] uppercase tracking-[2px] text-teal-200">
        Hospital Management
      </p>
    </div>
  </div>

  <span className="flex items-center gap-2 text-[11px] text-teal-100 bg-white/10 border border-white/20 backdrop-blur-md px-3.5 py-2 rounded-full">
    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
    Secure Portal
  </span>

</div>

      {/* Background Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/55 to-slate-950/30" />

  


      {/* Main Layout */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">

        {/* Left Content */}
        <div className="hidden lg:flex lg:col-span-7 flex-col min-h-[calc(100vh-3rem)] py-8 text-white">

         
          {/* Hero Section */}
          <div className="flex-1 flex flex-col justify-end max-w-2xl pb-2 py-12">

            <span className="w-fit px-4 py-2 mb-6 rounded-full bg-teal-500/15 text-teal-200 text-[11px] font-medium tracking-[1.5px] uppercase border border-teal-400/25">
              Modern Clinical Care
            </span>

            <h1 className="text-[24px] xl:text-[26px] font-normal leading-[1.4] tracking-normal">
  Smarter Care.
  <br />
  Faster Healing.
  <br />
  <span className="text-teal-300 font-normal">
    Complete Management.
  </span>
</h1>

            <p className="mt-5 text-sm text-slate-200/90 leading-7 max-w-lg font-normal">
  Empowering healthcare teams, doctors, and staff with real-time patient
  records, intuitive clinical workflows, and seamless hospital operations.
</p>
            {/* Decorative Indicators */}
            <div className="mt-8 flex items-center gap-2">
              <span className="w-9 h-1 rounded-full bg-teal-400" />
              <span className="w-2 h-1 rounded-full bg-white/40" />
              <span className="w-2 h-1 rounded-full bg-white/40" />
            </div>

          </div>

          {/* Footer */}
          <p className="text-[11px] text-slate-300/70">
            © 2026 Medivanta Hospital Management System
          </p>

        </div>

        {/* Right Authentication Section */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">

          <div className="w-full max-w-[390px] bg-white rounded-2xl shadow-2xl border border-white/60 px-6 py-1 sm:px-8 sm:py-2">

            {/* Logo for Mobile */}
            <div className="flex justify-center mb-5 lg:hidden">
              <img
                src={medivantaLogo}
                alt="Medivanta"
                className="h-12 w-auto object-contain"
              />
            </div>

            {/* Form Heading */}
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">
                {title}
              </h2>

              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                {subtitle}
              </p>
            </div>

            {/* Login / Signup Form */}
            {children}

          </div>

        </div>

      </div>
    </div>
  )
}
import React, { useState, useEffect, useCallback } from 'react'
import {
  ClipboardList,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  UserRound,
  Mail,
  Phone,
  Stethoscope,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'

import {
  fetchDoctorRequests,
  approveDoctorRequest,
  rejectDoctorRequest,
} from '../services/api'

export default function DoctorRequests() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [requests, setRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)
  const [toast, setToast] = useState(null)
  const [apiError, setApiError] = useState(null)

  const showToast = (type, message) => {
    setToast({ type, message })

    setTimeout(() => {
      setToast(null)
    }, 4000)
  }

  // Load pending doctor requests
  const loadRequests = useCallback(async () => {
    setIsLoading(true)
    setApiError(null)

    try {
      const data = await fetchDoctorRequests()
      setRequests(Array.isArray(data) ? data : [])
    } catch (error) {
      setApiError(error.message || 'Unable to load doctor requests.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadRequests()
  }, [loadRequests])

  // Approve doctor request
  const handleApprove = async (request) => {
    setProcessingId(request.request_id)

    try {
      await approveDoctorRequest(request.request_id)

      showToast(
        'success',
        `${request.full_name} has been approved successfully.`
      )

      await loadRequests()
    } catch (error) {
      showToast('error', error.message || 'Failed to approve doctor.')
    } finally {
      setProcessingId(null)
    }
  }

  // Reject doctor request
  const handleReject = async (request) => {
    const confirmed = window.confirm(
      `Are you sure you want to reject ${request.full_name}'s registration?`
    )

    if (!confirmed) return

    setProcessingId(request.request_id)

    try {
      await rejectDoctorRequest(request.request_id)

      showToast(
        'success',
        `${request.full_name}'s request has been rejected.`
      )

      await loadRequests()
    } catch (error) {
      showToast('error', error.message || 'Failed to reject doctor.')
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans antialiased text-slate-800">

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">

        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          showSearch={false}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">

          {/* Toast Notification */}
          {toast && (
            <div
              className={`p-4 rounded-2xl flex items-center gap-3 text-sm ${
                toast.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border border-rose-200 text-rose-900'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}

              <span className="font-semibold">{toast.message}</span>
            </div>
          )}

          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Doctor Requests
                </h1>

                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                  {requests.length} Pending
                </span>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Review and manage doctor registration applications.
              </p>
            </div>

            <button
              type="button"
              onClick={loadRequests}
              disabled={isLoading}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
              />
              Refresh
            </button>

          </div>

          {/* Pending Requests Card */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">

            <div className="p-5 border-b border-slate-100 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Pending Applications
                </h2>

                <p className="text-xs text-slate-500">
                  Doctor accounts waiting for administrator approval.
                </p>
              </div>
            </div>

            {/* Backend Error */}
            {apiError && (
              <div className="m-5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  <span>{apiError}</span>
                </div>
              </div>
            )}

            {/* Loading */}
            {isLoading ? (
              <div className="p-8 text-center text-slate-500 text-sm">
                Loading doctor requests...
              </div>
            ) : requests.length === 0 && !apiError ? (
              <div className="py-16 text-center">
                <div className="w-16 h-16 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto mb-4">
                  <ClipboardList className="w-8 h-8" />
                </div>

                <h3 className="font-bold text-slate-800">
                  No Pending Requests
                </h3>

                <p className="text-sm text-slate-500 mt-1">
                  New doctor registration applications will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">

                {requests.map((request) => (
                  <div
                    key={request.request_id}
                    className="p-5 hover:bg-slate-50/70 transition"
                  >

                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">

                      {/* Doctor Information */}
                      <div className="flex items-start gap-4">

                        <div className="w-12 h-12 rounded-full bg-teal-700 text-white flex items-center justify-center shrink-0">
                          <UserRound className="w-6 h-6" />
                        </div>

                        <div className="min-w-0">

                          <h3 className="font-bold text-slate-900 text-base">
                            {request.full_name}
                          </h3>

                          <div className="flex flex-col gap-2 mt-3 text-xs text-slate-600">

                            <span className="flex items-center gap-2">
                              <Mail className="w-3.5 h-3.5 text-teal-600" />
                              {request.email}
                            </span>

                            <span className="flex items-center gap-2">
                              <Stethoscope className="w-3.5 h-3.5 text-teal-600" />
                              {request.specialization || 'Not specified'}
                            </span>

                            <span className="flex items-center gap-2">
                              <Phone className="w-3.5 h-3.5 text-teal-600" />
                              {request.phone || 'Not provided'}
                            </span>

                          </div>

                        </div>
                      </div>

                      {/* Status and Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3">

                        <span className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
                          <Clock className="w-3.5 h-3.5" />
                          Pending
                        </span>

                        <button
                          type="button"
                          onClick={() => handleApprove(request)}
                          disabled={processingId !== null}
                          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {processingId === request.request_id
                            ? 'Processing...'
                            : 'Approve'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleReject(request)}
                          disabled={processingId !== null}
                          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition disabled:opacity-50"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>

                      </div>

                    </div>

                    {/* Registration Date */}
                    <p className="text-[11px] text-slate-400 mt-4">
                      Registered:{' '}
                      {request.created_at
                        ? new Date(request.created_at).toLocaleString()
                        : 'Date unavailable'}
                    </p>

                  </div>
                ))}

              </div>
            )}

          </div>

        </main>
      </div>
    </div>
  )
}
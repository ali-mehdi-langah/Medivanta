import React from 'react'
import { AlertTriangle, Loader2, X } from 'lucide-react'

  export default function DeletePatientModal({
    isOpen,
    onClose,
    onConfirm,
    patient,
    isDeleting = false,
    deleteError = '',
  }) {
  if (!isOpen || !patient) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden animate-fadeIn p-6"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <button
            onClick={onClose}
            disabled={isDeleting}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4">
          <h3 className="text-lg font-bold text-slate-900">
            Delete Patient?
          </h3>

          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Are you sure you want to permanently delete this patient record?
            This action cannot be undone.
          </p>

          <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
  <p className="text-sm font-bold text-slate-800">
    {patient.full_name}
  </p>

  <p className="text-xs text-slate-600">
    Patient ID: #{patient.patient_id}
  </p>

  <p className="text-xs text-slate-600">
    Age: {patient.age ?? 'N/A'}
  </p>

  <p className="text-xs text-slate-600">
    Phone: {patient.phone ?? 'N/A'}
  </p>

  <p className="text-xs text-slate-600">
    Address: {patient.address ?? 'N/A'}
  </p>
</div>
        </div>

      {deleteError && (
  <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
    {deleteError}
  </div>
)}

<div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-70"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Deleting...
              </>
            ) : (
              'Confirm Delete'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
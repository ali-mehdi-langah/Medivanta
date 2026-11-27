/**
 * API service for connecting to the existing Medivanta Express backend.
 * Backend base URL: http://localhost:5000
 */

const API_BASE_URL = 'http://localhost:5000';
// Get the authentication token
function getAuthHeaders() {
  const token =
    localStorage.getItem('medivanta_token') ||
    sessionStorage.getItem('medivanta_token')

  return {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/json',
  }
}

/**
 * Fetch all patients from backend
 * GET /api/patients
 */
export async function fetchPatients() {
  const response = await fetch(`${API_BASE_URL}/api/patients`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch patients (${response.status} ${response.statusText})`);
  }
  return response.json();
}

/**
 * Add a new patient
 * POST /api/patients
 */
export async function createPatient(patientData) {
  const response = await fetch(`${API_BASE_URL}/api/patients`, {
    method: 'POST',
  headers: {
  ...getAuthHeaders(),
  'Content-Type': 'application/json',
},
    body: JSON.stringify(patientData),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to add patient (${response.status})`);
  }
  return response.json();
}

/**
 * Update an existing patient
 * PUT /api/patients/:id
 */
export async function updatePatient(id, patientData) {
  const response = await fetch(`${API_BASE_URL}/api/patients/${id}`, {
    method: 'PUT',
  headers: {
  ...getAuthHeaders(),
  'Content-Type': 'application/json',
},
    body: JSON.stringify(patientData),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to update patient (${response.status})`);
  }
  return response.json();
}

/**
 * Delete a patient
 * DELETE /api/patients/:id
 */
export async function deletePatient(id) {
  const response = await fetch(`${API_BASE_URL}/api/patients/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to delete patient (${response.status})`);
  }
  return response.json();
}

/**
 * Fetch all doctors from backend
 * GET /api/doctors
 */
export async function fetchDoctors() {
  const response = await fetch(`${API_BASE_URL}/api/doctors`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch doctors (${response.status} ${response.statusText})`);
  }
  return response.json();
}

/**
 * Add a new doctor
 * POST /api/doctors
 */
export async function createDoctor(doctorData) {
  const response = await fetch(`${API_BASE_URL}/api/doctors`, {
    method: 'POST',
  headers: {
  ...getAuthHeaders(),
  'Content-Type': 'application/json',
},
    body: JSON.stringify(doctorData),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to add doctor (${response.status})`);
  }
  return response.json();
}

/**
 * Update an existing doctor
 * PUT /api/doctors/:id
 */
export async function updateDoctor(id, doctorData) {
  const response = await fetch(`${API_BASE_URL}/api/doctors/${id}`, {
    method: 'PUT',
headers: {
  ...getAuthHeaders(),
  'Content-Type': 'application/json',
},
    body: JSON.stringify(doctorData),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to update doctor (${response.status})`);
  }
  return response.json();
}

/**
 * Delete a doctor
 * DELETE /api/doctors/:id
 */
export async function deleteDoctor(id) {
  const response = await fetch(`${API_BASE_URL}/api/doctors/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to delete doctor (${response.status})`);
  }
  return response.json();
}

/**
 * Fetch all appointments from backend
 * GET /api/appointments
 */
export async function fetchAppointments() {
  const response = await fetch(`${API_BASE_URL}/api/appointments`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch appointments (${response.status} ${response.statusText})`);
  }
  return response.json();
}
/**
 * Add a new appointment
 * POST /api/appointments
 */
export async function createAppointment(appointmentData) {
  const response = await fetch(`${API_BASE_URL}/api/appointments`, {
    method: 'POST',
   headers: {
  ...getAuthHeaders(),
  'Content-Type': 'application/json',
},
    body: JSON.stringify(appointmentData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to create appointment');
  }

  return response.json();
}

/**
 * Update an appointment
 * PUT /api/appointments/:id
 */
export async function updateAppointment(id, appointmentData) {
  const response = await fetch(`${API_BASE_URL}/api/appointments/${id}`, {
    method: 'PUT',
    headers: {
  ...getAuthHeaders(),
  'Content-Type': 'application/json',
},
    body: JSON.stringify(appointmentData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to update appointment');
  }

  return response.json();
}

/**
 * Delete an appointment
 * DELETE /api/appointments/:id
 */
export async function deleteAppointment(id) {
  const response = await fetch(`${API_BASE_URL}/api/appointments/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to delete appointment');
  }

  return response.json();
}
// Get appointments belonging to the logged-in patient
export async function fetchMyAppointments() {
  const token =
    localStorage.getItem('medivanta_token') ||
    sessionStorage.getItem('medivanta_token')

  const response = await fetch(`${API_BASE_URL}/api/patient/appointments`, {
    headers: {
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch your appointments')
  }

  return data
}


// Book an appointment for the logged-in patient
export async function bookPatientAppointment(appointmentData) {
  const token =
    localStorage.getItem('medivanta_token') ||
    sessionStorage.getItem('medivanta_token')

  const response = await fetch(`${API_BASE_URL}/api/patient/appointments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(appointmentData),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to book appointment')
  }

  return data
}
// Fetch pending doctor registration requests
export async function fetchDoctorRequests() {
  const response = await fetch(`${API_BASE_URL}/api/doctor-requests`, {
    headers: getAuthHeaders(),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to fetch doctor requests')
  }

  return data
}

// Approve a doctor registration request
export async function approveDoctorRequest(id) {
  const response = await fetch(
    `${API_BASE_URL}/api/doctor-requests/${id}/approve`,
    {
      method: 'PUT',
      headers: getAuthHeaders(),
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to approve doctor')
  }

  return data
}

// Reject a doctor registration request
export async function rejectDoctorRequest(id) {
  const response = await fetch(
    `${API_BASE_URL}/api/doctor-requests/${id}/reject`,
    {
      method: 'POST',
      headers: getAuthHeaders(),
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to reject doctor')
  }

  return data
}

// Fetch logged-in doctor's dashboard data
export async function fetchDoctorDashboard() {
  const response = await fetch(
    `${API_BASE_URL}/api/doctor/dashboard`,
    {
      headers: getAuthHeaders(),
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Failed to load doctor dashboard')
  }

  return data
}
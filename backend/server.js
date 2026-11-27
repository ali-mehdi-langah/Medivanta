const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Medivanta API is running");
});

// Test database connection
app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 AS result");

        res.json({
            message: "Database connected successfully",
            data: rows
        });

    } catch (error) {
        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Get logged-in doctor's dashboard data
app.get(
    "/api/doctor/dashboard",
    authenticateToken,
    allowDoctor,
    async (req, res) => {
        try {
            const userId = req.user.user_id;

            // Get doctor's information
            const [doctors] = await db.query(
                `SELECT doctor_id, full_name, specialization, phone
                 FROM doctors
                 WHERE user_id = ?`,
                [userId]
            );

            if (doctors.length === 0) {
                return res.status(404).json({
                    message: "Doctor record not found."
                });
            }

            const doctor = doctors[0];

            // Get this doctor's appointments
            const [appointments] = await db.query(
                `SELECT
                    a.appointment_id,
                    a.appointment_date,
                    a.appointment_time,
                    a.status,
                    p.full_name AS patient_name
                 FROM appointments a
                 JOIN patients p
                    ON a.patient_id = p.patient_id
                 WHERE a.doctor_id = ?
                 ORDER BY a.appointment_date ASC,
                          a.appointment_time ASC`,
                [doctor.doctor_id]
            );

            res.json({
                doctor,
                appointments
            });

        } catch (error) {
            console.error("Doctor dashboard error:", error);

            res.status(500).json({
                message: "Failed to load doctor dashboard."
            });
        }
    }
);
// GET PENDING DOCTOR REQUESTS
app.get(
    "/api/doctor-requests",
    authenticateToken,
    allowAdmin,
    async (req, res) => {
        try {
            const [requests] = await db.query(
                `SELECT request_id, full_name, email,
                        specialization, phone, status, created_at
                 FROM doctor_requests
                 WHERE status = 'Pending'
                 ORDER BY created_at DESC`
            );

            res.json(requests);

        } catch (error) {
            console.error("Doctor requests error:", error);

            res.status(500).json({
                message: "Failed to fetch doctor requests."
            });
        }
    }
);
// APPROVE DOCTOR REGISTRATION
app.put(
    "/api/doctor-requests/:id/approve",
    authenticateToken,
    allowAdmin,
    async (req, res) => {
        const connection = await db.getConnection();

        try {
            const { id } = req.params;

            await connection.beginTransaction();

            // Find pending request
            const [requests] = await connection.query(
                `SELECT * FROM doctor_requests
                 WHERE request_id = ? AND status = 'Pending'`,
                [id]
            );

            if (requests.length === 0) {
                await connection.rollback();

                return res.status(404).json({
                    message: "Pending doctor request not found."
                });
            }

            const doctor = requests[0];

            // Create doctor login account
            const [userResult] = await connection.query(
                `INSERT INTO users
                 (full_name, email, password, role)
                 VALUES (?, ?, ?, 'doctor')`,
                [
                    doctor.full_name,
                    doctor.email,
                    doctor.password
                ]
            );

            // Create doctor record and link user account
            await connection.query(
                `INSERT INTO doctors
                 (user_id, full_name, specialization, phone)
                 VALUES (?, ?, ?, ?)`,
                [
                    userResult.insertId,
                    doctor.full_name,
                    doctor.specialization,
                    doctor.phone
                ]
            );

            // Update request status
            await connection.query(
                `UPDATE doctor_requests
                 SET status = 'Approved'
                 WHERE request_id = ?`,
                [id]
            );

            await connection.commit();

            res.json({
                message: "Doctor approved successfully."
            });

        } catch (error) {
            await connection.rollback();

            console.error("Doctor approval error:", error);

            res.status(500).json({
                message: "Failed to approve doctor."
            });

        } finally {
            connection.release();
        }
    }
);
// REJECT DOCTOR REGISTRATION
app.put(
    "/api/doctor-requests/:id/reject",
    authenticateToken,
    allowAdmin,
    async (req, res) => {
        try {
            const { id } = req.params;

            const [result] = await db.query(
                `UPDATE doctor_requests
                 SET status = 'Rejected'
                 WHERE request_id = ? AND status = 'Pending'`,
                [id]
            );

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Pending doctor request not found."
                });
            }

            res.json({
                message: "Doctor registration rejected successfully."
            });

        } catch (error) {
            console.error("Doctor rejection error:", error);
            res.status(500).json({
                message: "Failed to reject doctor registration."
            });
        }
    }
);
// Get all patients
app.get("/api/patients", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const [patients] = await db.query(
            "SELECT * FROM patients"
        );

        res.json(patients);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching patients"
        });
    }
});
// Get all doctors
app.get("/api/doctors", authenticateToken, async (req, res) => {
    try {
        const [doctors] = await db.query(
            "SELECT * FROM doctors"
        );

        res.json(doctors);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching doctors"
        });
    }
});
// Get all appointments
app.get("/api/appointments", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const [appointments] = await db.query(`
            SELECT
                appointments.appointment_id,
                appointments.patient_id,
                appointments.doctor_id,
                patients.full_name AS patient_name,
                doctors.full_name AS doctor_name,
                doctors.specialization,
                appointments.appointment_date,
                appointments.appointment_time,
                appointments.status
            FROM appointments
            INNER JOIN patients
                ON appointments.patient_id = patients.patient_id
            INNER JOIN doctors
                ON appointments.doctor_id = doctors.doctor_id
        `);

        res.json(appointments);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching appointments"
        });
    }
});
// Add a new patient
app.post("/api/patients", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const { full_name, age, gender, phone, address } = req.body;

        const [result] = await db.query(
            `INSERT INTO patients
            (full_name, age, gender, phone, address)
            VALUES (?, ?, ?, ?, ?)`,
            [full_name, age, gender, phone, address]
        );

        res.status(201).json({
            message: "Patient added successfully",
            patient_id: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            message: "Error adding patient"
        });
    }
});
// Update patient
app.put("/api/patients/:id", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, age, gender, phone, address } = req.body;

        const [result] = await db.query(
            `UPDATE patients
             SET full_name = ?, age = ?, gender = ?, phone = ?, address = ?
             WHERE patient_id = ?`,
            [full_name, age, gender, phone, address, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        res.json({
            message: "Patient updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating patient"
        });
    }
});
// Delete patient
app.delete("/api/patients/:id", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM patients WHERE patient_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Patient not found"
            });
        }

        res.json({
            message: "Patient deleted successfully"
        });

    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                message: "Cannot delete this patient because appointment records exist."
            });
        }

        console.error("Patient deletion error:", error);

        res.status(500).json({
            message: "Error deleting patient"
        });
    }
});
// Add a new doctor
app.post("/api/doctors", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const { full_name, specialization, phone } = req.body;

        const [result] = await db.query(
            `INSERT INTO doctors
            (full_name, specialization, phone)
            VALUES (?, ?, ?)`,
            [full_name, specialization, phone]
        );

        res.status(201).json({
            message: "Doctor added successfully",
            doctor_id: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            message: "Error adding doctor"
        });
    }
});
// Update doctor
app.put("/api/doctors/:id", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, specialization, phone } = req.body;

        const [result] = await db.query(
            `UPDATE doctors
             SET full_name = ?, specialization = ?, phone = ?
             WHERE doctor_id = ?`,
            [full_name, specialization, phone, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        res.json({
            message: "Doctor updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating doctor"
        });
    }
});
// Delete doctor
app.delete("/api/doctors/:id", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM doctors WHERE doctor_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        res.json({
            message: "Doctor deleted successfully"
        });

    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                message: "Cannot delete this doctor because appointment records exist."
            });
        }

        console.error("Doctor deletion error:", error);

        res.status(500).json({
            message: "Error deleting doctor"
        });
    }
});
async function createAppointmentSafely({
    patient_id,
    doctor_id,
    appointment_date,
    appointment_time,
    status = 'Scheduled'
}) {
    const connection = await db.getConnection();

    try {
        await connection.beginTransaction();

        // Lock the doctor's row to prevent simultaneous bookings
        const [doctors] = await connection.query(
            "SELECT doctor_id FROM doctors WHERE doctor_id = ? FOR UPDATE",
            [doctor_id]
        );

        if (doctors.length === 0) {
            await connection.rollback();
            return { error: 'DOCTOR_NOT_FOUND' };
        }

        // Check whether the selected slot is already occupied
        if (status !== 'Cancelled') {
            const [existing] = await connection.query(
                `SELECT appointment_id
                 FROM appointments
                 WHERE doctor_id = ?
                 AND appointment_date = ?
                 AND appointment_time = ?
                 AND status <> 'Cancelled'
                 LIMIT 1`,
                [doctor_id, appointment_date, appointment_time]
            );

            if (existing.length > 0) {
                await connection.rollback();
                return { error: 'SLOT_ALREADY_BOOKED' };
            }
        }

        // Create appointment
        const [result] = await connection.query(
            `INSERT INTO appointments
             (patient_id, doctor_id, appointment_date, appointment_time, status)
             VALUES (?, ?, ?, ?, ?)`,
            [
                patient_id,
                doctor_id,
                appointment_date,
                appointment_time,
                status
            ]
        );

        await connection.commit();

        return {
            appointment_id: result.insertId
        };

    } catch (error) {
        await connection.rollback();
        throw error;

    } finally {
        connection.release();
    }
}
// Add a new appointment
app.post("/api/appointments", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const {
            patient_id,
            doctor_id,
            appointment_date,
            appointment_time,
            status
        } = req.body;

        if (!patient_id || !doctor_id || !appointment_date || !appointment_time) {
            return res.status(400).json({
                message: "Patient, doctor, date and time are required."
            });
        }

        const result = await createAppointmentSafely({
            patient_id,
            doctor_id,
            appointment_date,
            appointment_time,
            status: status || 'Scheduled'
        });

        if (result.error === 'DOCTOR_NOT_FOUND') {
            return res.status(404).json({
                message: "Doctor not found."
            });
        }

        if (result.error === 'SLOT_ALREADY_BOOKED') {
            return res.status(409).json({
                message: "This doctor already has an appointment at the selected date and time. Please choose another time."
            });
        }

        res.status(201).json({
            message: "Appointment created successfully",
            appointment_id: result.appointment_id
        });

    } catch (error) {
        console.error("Create appointment error:", error);

        res.status(500).json({
            message: "Error creating appointment."
        });
    }
});

// Update appointment
app.put("/api/appointments/:id", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const {
            patient_id,
            doctor_id,
            appointment_date,
            appointment_time,
            status
        } = req.body;

        const [result] = await db.query(
            `UPDATE appointments
             SET patient_id = ?, doctor_id = ?, appointment_date = ?, appointment_time = ?, status = ?
             WHERE appointment_id = ?`,
            [patient_id, doctor_id, appointment_date, appointment_time, status || 'Scheduled', id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        res.json({
            message: "Appointment updated successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error updating appointment"
        });
    }
});

// Delete appointment
app.delete("/api/appointments/:id", authenticateToken, allowAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM appointments WHERE appointment_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        res.json({
            message: "Appointment deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Error deleting appointment"
        });
    }
});
// PATIENT SIGNUP API
app.post("/api/signup", async (req, res) => {
    try {
        const { full_name, email, password, age, gender, phone, address } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({
                message: "Name, email and password are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        const [existingUser] = await db.query(
            "SELECT user_id FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const connection = await db.getConnection();

        try {
            await connection.beginTransaction();

            const [userResult] = await connection.query(
                "INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, 'patient')",
                [full_name, email, hashedPassword]
            );

            await connection.query(
                `INSERT INTO patients
                (user_id, full_name, age, gender, phone, address)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    userResult.insertId,
                    full_name,
                    age || null,
                    gender || null,
                    phone || null,
                    address || null
                ]
            );

            await connection.commit();

            res.status(201).json({
                message: "Patient registered successfully!"
            });

        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }

    } catch (error) {
        console.error("Signup error:", error);

        res.status(500).json({
            message: "Registration failed."
        });
    }
});
// DOCTOR REGISTRATION REQUEST API
app.post("/api/doctor/register", async (req, res) => {
    try {
        const {
            full_name,
            email,
            password,
            specialization,
            phone
        } = req.body;

        if (!full_name || !email || !password || !specialization || !phone) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        // Check whether email already belongs to an account
        const [existingUser] = await db.query(
            "SELECT user_id FROM users WHERE email = ?",
            [email]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        // Check existing registration requests
        const [existingRequest] = await db.query(
            "SELECT request_id FROM doctor_requests WHERE email = ?",
            [email]
        );

        if (existingRequest.length > 0) {
            return res.status(409).json({
                message: "A registration request already exists for this email."
            });
        }

        // Hash password before storing it
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save registration request
        await db.query(
            `INSERT INTO doctor_requests
            (full_name, email, password, specialization, phone)
            VALUES (?, ?, ?, ?, ?)`,
            [
                full_name,
                email,
                hashedPassword,
                specialization,
                phone
            ]
        );

        res.status(201).json({
            message: "Registration request submitted successfully. Please wait for admin approval."
        });

    } catch (error) {
        console.error("Doctor registration error:", error);

        res.status(500).json({
            message: "Doctor registration failed."
        });
    }
});
// LOGIN API
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = users[0];

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful!",
            token,
            user: {
                user_id: user.user_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Login failed."
        });
    }
});
// AUTHENTICATION MIDDLEWARE
function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Authentication required."
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                message: "Invalid or expired token."
            });
        }

        req.user = user;
        next();
    });
}


// PATIENT ROLE MIDDLEWARE
function allowPatient(req, res, next) {
    if (req.user.role !== "patient") {
        return res.status(403).json({
            message: "Access denied. Patients only."
        });
    }

    next();
}
// ADMIN / STAFF ROLE MIDDLEWARE
function allowAdmin(req, res, next) {
    if (req.user.role !== "admin" && req.user.role !== "staff") {
        return res.status(403).json({
            message: "Access denied. Admin/Staff only."
        });
    }

    next();
}
function allowDoctor(req, res, next) {
    if (req.user.role !== "doctor") {
        return res.status(403).json({
            message: "Access denied. Doctors only."
        });
    }

    next();
}


// GET LOGGED-IN PATIENT'S APPOINTMENTS
app.get(
    "/api/patient/appointments",
    authenticateToken,
    allowPatient,
    async (req, res) => {
        try {
            const [patients] = await db.query(
                "SELECT patient_id FROM patients WHERE user_id = ?",
                [req.user.user_id]
            );

            if (patients.length === 0) {
                return res.status(404).json({
                    message: "Patient profile not found."
                });
            }

            const patientId = patients[0].patient_id;

            const [appointments] = await db.query(
                `SELECT
                    a.appointment_id,
                    a.doctor_id,
                    d.full_name AS doctor_name,
                    d.specialization,
                    a.appointment_date,
                    a.appointment_time,
                    a.status
                 FROM appointments a
                 JOIN doctors d ON a.doctor_id = d.doctor_id
                 WHERE a.patient_id = ?
                 ORDER BY a.appointment_date DESC`,
                [patientId]
            );

            res.json(appointments);

        } catch (error) {
            console.error("Patient appointments error:", error);

            res.status(500).json({
                message: "Failed to fetch appointments."
            });
        }
    }
);


// BOOK APPOINTMENT FOR LOGGED-IN PATIENT
app.post(
    "/api/patient/appointments",
    authenticateToken,
    allowPatient,
    async (req, res) => {
        try {
            const {
                doctor_id,
                appointment_date,
                appointment_time
            } = req.body;

            if (!doctor_id || !appointment_date || !appointment_time) {
                return res.status(400).json({
                    message: "Doctor, date and time are required."
                });
            }

            const [patients] = await db.query(
                "SELECT patient_id FROM patients WHERE user_id = ?",
                [req.user.user_id]
            );

            if (patients.length === 0) {
                return res.status(404).json({
                    message: "Patient profile not found."
                });
            }

            const result = await createAppointmentSafely({
                patient_id: patients[0].patient_id,
                doctor_id,
                appointment_date,
                appointment_time,
                status: 'Scheduled'
            });

            if (result.error === 'DOCTOR_NOT_FOUND') {
                return res.status(404).json({
                    message: "Doctor not found."
                });
            }

            if (result.error === 'SLOT_ALREADY_BOOKED') {
                return res.status(409).json({
                    message: "This doctor already has an appointment at the selected date and time. Please choose another time."
                });
            }

            res.status(201).json({
                message: "Appointment booked successfully!",
                appointment_id: result.appointment_id
            });

        } catch (error) {
            console.error("Booking appointment error:", error);

            res.status(500).json({
                message: "Failed to book appointment."
            });
        }
    }
);// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
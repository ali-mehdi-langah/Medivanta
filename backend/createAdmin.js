require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("./db");

async function createAdmin() {
    try {
        const full_name = "Hospital Admin";
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        const [existing] = await db.query(
            "SELECT user_id FROM users WHERE email = ?",
            [email]
        );

        if (existing.length > 0) {
            console.log("Admin account already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            `INSERT INTO users (full_name, email, password, role)
             VALUES (?, ?, ?, 'admin')`,
            [full_name, email, hashedPassword]
        );

        console.log("Admin account created successfully!");

    } catch (error) {
        console.error("Error creating admin:", error);
    } finally {
        await db.end();
    }
}

createAdmin();
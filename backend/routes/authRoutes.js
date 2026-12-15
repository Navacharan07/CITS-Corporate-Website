
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { pool } = require("../db");

const router = express.Router();

// FIRST ADMIN REGISTRATION
router.post("/register", async (req, res) => {
    const { full_name, email, password, phone } = req.body;

    if (!full_name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: "Name, email and password are required."
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters."
        });
    }

    let connection;

    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [admins] = await connection.query(
            "SELECT admin_id FROM admin_users LIMIT 1 FOR UPDATE"
        );

        if (admins.length > 0) {
            await connection.rollback();
            return res.status(403).json({
                success: false,
                message: "Admin registration is closed."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [existing] = await connection.query(
            "SELECT user_id FROM users WHERE email = ?",
            [normalizedEmail]
        );

        if (existing.length > 0) {
            await connection.rollback();
            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const [user] = await connection.query(
            `INSERT INTO users
            (full_name, email, password_hash, phone, role)
            VALUES (?, ?, ?, ?, 'admin')`,
            [full_name.trim(), normalizedEmail, hashedPassword, phone || null]
        );

        await connection.query(
            `INSERT INTO admin_users
            (user_id, admin_role, permissions)
            VALUES (?, 'super_admin', ?)`,
            [
                user.insertId,
                JSON.stringify([
                    "manage_content",
                    "manage_jobs",
                    "manage_applications",
                    "manage_enquiries",
                    "manage_admins"
                ])
            ]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "First admin registered successfully.",
            user_id: user.insertId
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.error("Registration error:", error.message);

        res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    } finally {
        if (connection) connection.release();
    }
});

// ADMIN LOGIN
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password are required."
        });
    }

    try {
        const [rows] = await pool.query(
            `SELECT u.user_id, u.full_name, u.email,
                    u.password_hash, u.role, a.admin_role
             FROM users u
             INNER JOIN admin_users a ON u.user_id = a.user_id
             WHERE u.email = ? AND u.role = 'admin'`,
            [email.trim().toLowerCase()]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const admin = rows[0];

        const validPassword = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET missing in .env");
        }

        const token = jwt.sign(
            {
                user_id: admin.user_id,
                email: admin.email,
                role: admin.role,
                admin_role: admin.admin_role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            success: true,
            message: "Admin login successful.",
            token,
            admin: {
                user_id: admin.user_id,
                full_name: admin.full_name,
                email: admin.email,
                admin_role: admin.admin_role
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});

module.exports = router;

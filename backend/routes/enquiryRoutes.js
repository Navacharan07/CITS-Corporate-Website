
const express = require("express");
const { pool } = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

// PUBLIC: Submit an enquiry
router.post("/", async (req, res) => {
    const { full_name, email, phone, subject, message } = req.body;

    try {
        if (!full_name || !full_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Full name is required."
            });
        }

        if (!email || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Email is required."
            });
        }

        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message is required."
            });
        }

        const [result] = await pool.query(
            `INSERT INTO enquiries
            (full_name, email, phone, subject, message)
            VALUES (?, ?, ?, ?, ?)`,
            [
                full_name.trim(),
                email.trim(),
                phone || null,
                subject || null,
                message.trim()
            ]
        );

        res.status(201).json({
            success: true,
            message: "Enquiry submitted successfully.",
            enquiry_id: result.insertId
        });

    } catch (error) {
        console.error("Submit enquiry error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to submit enquiry."
        });
    }
});

// ADMIN: Get all enquiries
router.get("/", verifyToken, async (req, res) => {
    try {
        const [enquiries] = await pool.query(
            `SELECT *
             FROM enquiries
             ORDER BY submitted_at DESC`
        );

        res.status(200).json({
            success: true,
            total: enquiries.length,
            enquiries
        });

    } catch (error) {
        console.error("Get enquiries error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve enquiries."
        });
    }
});

// ADMIN: Update enquiry status
router.put("/:id/status", verifyToken, async (req, res) => {
    const enquiryId = Number(req.params.id);
    const { enquiry_status } = req.body;

    const allowedStatuses = [
        "New",
        "In Progress",
        "Resolved"
    ];

    if (!Number.isInteger(enquiryId) || enquiryId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid enquiry ID."
        });
    }

    if (!allowedStatuses.includes(enquiry_status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid enquiry status."
        });
    }

    try {
        const [result] = await pool.query(
            `UPDATE enquiries
             SET enquiry_status = ?
             WHERE enquiry_id = ?`,
            [enquiry_status, enquiryId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Enquiry status updated successfully."
        });

    } catch (error) {
        console.error("Update enquiry error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update enquiry status."
        });
    }
});

module.exports = router;

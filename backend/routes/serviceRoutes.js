
const express = require("express");
const { pool } = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

// PUBLIC: Get active services (No login required)
router.get("/public", async (req, res) => {
    try {
        const [services] = await pool.query(
            `SELECT service_id, service_name, description, icon, image_url
             FROM services
             WHERE is_active = 1
             ORDER BY service_id DESC`
        );

        res.status(200).json({
            success: true,
            total: services.length,
            services
        });
    } catch (error) {
        console.error("Public services error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve public services."
        });
    }
});

// ADMIN: Get all services
router.get("/", verifyToken, async (req, res) => {
    try {
        const [services] = await pool.query(
            "SELECT * FROM services ORDER BY service_id DESC"
        );

        res.status(200).json({
            success: true,
            total: services.length,
            services
        });
    } catch (error) {
        console.error("Get services error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve services."
        });
    }
});

// ADMIN: Add new service
router.post("/", verifyToken, async (req, res) => {
    const { service_name, description, icon, image_url, is_active } = req.body;

    if (!service_name || !service_name.trim()) {
        return res.status(400).json({
            success: false,
            message: "Service name is required."
        });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO services
            (service_name, description, icon, image_url, is_active)
            VALUES (?, ?, ?, ?, ?)`,
            [
                service_name.trim(),
                description || null,
                icon || null,
                image_url || null,
                is_active === undefined ? 1 : (is_active ? 1 : 0)
            ]
        );

        res.status(201).json({
            success: true,
            message: "Service added successfully.",
            service_id: result.insertId
        });
    } catch (error) {
        console.error("Add service error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to add service."
        });
    }
});

// ADMIN: Update service
router.put("/:id", verifyToken, async (req, res) => {
    const serviceId = Number(req.params.id);
    const { service_name, description, icon, image_url, is_active } = req.body;

    if (!Number.isInteger(serviceId) || serviceId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid service ID."
        });
    }

    if (!service_name || !service_name.trim()) {
        return res.status(400).json({
            success: false,
            message: "Service name is required."
        });
    }

    try {
        const [result] = await pool.query(
            `UPDATE services
             SET service_name = ?, description = ?, icon = ?,
                 image_url = ?, is_active = ?
             WHERE service_id = ?`,
            [
                service_name.trim(),
                description || null,
                icon || null,
                image_url || null,
                is_active === undefined ? 1 : (is_active ? 1 : 0),
                serviceId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Service not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Service updated successfully."
        });
    } catch (error) {
        console.error("Update service error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to update service."
        });
    }
});

// ADMIN: Delete service
router.delete("/:id", verifyToken, async (req, res) => {
    const serviceId = Number(req.params.id);

    if (!Number.isInteger(serviceId) || serviceId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid service ID."
        });
    }

    try {
        const [result] = await pool.query(
            "DELETE FROM services WHERE service_id = ?",
            [serviceId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Service not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Service deleted successfully."
        });
    } catch (error) {
        console.error("Delete service error:", error.message);
        res.status(500).json({
            success: false,
            message: "Unable to delete service."
        });
    }
});

module.exports = router;

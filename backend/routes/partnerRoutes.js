
const express = require("express");
const { pool } = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

const allowedTypes = ["Client", "Partner"];

// PUBLIC: Get Active Clients and Partners (No login required)
router.get("/public", async (req, res) => {
    try {
        const [partners] = await pool.query(
            `SELECT partner_id, organization_name,
                    organization_type, description,
                    logo_url, website_url
             FROM clients_partners
             WHERE is_active = 1
             ORDER BY partner_id DESC`
        );

        res.status(200).json({
            success: true,
            total: partners.length,
            partners
        });

    } catch (error) {
        console.error("Public partners error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve public clients and partners."
        });
    }
});

// ADMIN: Get All Clients and Partners
router.get("/", verifyToken, async (req, res) => {
    try {
        const [partners] = await pool.query(
            `SELECT *
             FROM clients_partners
             ORDER BY partner_id DESC`
        );

        res.status(200).json({
            success: true,
            total: partners.length,
            partners
        });

    } catch (error) {
        console.error("Get partners error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve clients and partners."
        });
    }
});

// ADMIN: Add New Client or Partner
router.post("/", verifyToken, async (req, res) => {
    const {
        organization_name,
        organization_type,
        description,
        logo_url,
        website_url,
        is_active
    } = req.body;

    try {
        if (!organization_name || !organization_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Organization name is required."
            });
        }

        if (!allowedTypes.includes(organization_type)) {
            return res.status(400).json({
                success: false,
                message: "Type must be Client or Partner."
            });
        }

        const [result] = await pool.query(
            `INSERT INTO clients_partners
            (
                organization_name,
                organization_type,
                description,
                logo_url,
                website_url,
                is_active
            )
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                organization_name.trim(),
                organization_type,
                description || null,
                logo_url || null,
                website_url || null,
                is_active === undefined ? 1 : Number(is_active)
            ]
        );

        res.status(201).json({
            success: true,
            message: "Client/Partner added successfully.",
            partner_id: result.insertId
        });

    } catch (error) {
        console.error("Add partner error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to add client/partner."
        });
    }
});

// ADMIN: Update Client or Partner
router.put("/:id", verifyToken, async (req, res) => {
    const partnerId = Number(req.params.id);

    const {
        organization_name,
        organization_type,
        description,
        logo_url,
        website_url,
        is_active
    } = req.body;

    if (!Number.isInteger(partnerId) || partnerId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid partner ID."
        });
    }

    if (
        !organization_name ||
        !organization_name.trim() ||
        !allowedTypes.includes(organization_type)
    ) {
        return res.status(400).json({
            success: false,
            message: "Valid organization name and type are required."
        });
    }

    if (
        is_active !== undefined &&
        ![0, 1, true, false].includes(is_active)
    ) {
        return res.status(400).json({
            success: false,
            message: "is_active must be 0 or 1."
        });
    }

    try {
        const [result] = await pool.query(
            `UPDATE clients_partners
             SET
                organization_name = ?,
                organization_type = ?,
                description = ?,
                logo_url = ?,
                website_url = ?,
                is_active = ?
             WHERE partner_id = ?`,
            [
                organization_name.trim(),
                organization_type,
                description || null,
                logo_url || null,
                website_url || null,
                is_active === undefined ? 1 : Number(is_active),
                partnerId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Client/Partner not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Client/Partner updated successfully."
        });

    } catch (error) {
        console.error("Update partner error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update client/partner."
        });
    }
});

// ADMIN: Delete Client or Partner
router.delete("/:id", verifyToken, async (req, res) => {
    const partnerId = Number(req.params.id);

    if (!Number.isInteger(partnerId) || partnerId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid partner ID."
        });
    }

    try {
        const [result] = await pool.query(
            `DELETE FROM clients_partners
             WHERE partner_id = ?`,
            [partnerId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Client/Partner not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Client/Partner deleted successfully."
        });

    } catch (error) {
        console.error("Delete partner error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to delete client/partner."
        });
    }
});

module.exports = router;

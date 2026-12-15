
const express = require("express");
const { pool } = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();


// PUBLIC: Get all company content (No authentication required)
router.get("/public", async (req, res) => {
    try {
        const [content] = await pool.query(
            `SELECT content_id, section_name, title,
                    description, image_url, updated_at
             FROM company_content
             ORDER BY content_id DESC`
        );

        res.status(200).json({
            success: true,
            total: content.length,
            content
        });

    } catch (error) {
        console.error("Public company content error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve public company content."
        });
    }
});


// ADMIN: Get all company content
router.get("/", verifyToken, async (req, res) => {
    try {
        const [content] = await pool.query(
            `SELECT *
             FROM company_content
             ORDER BY content_id DESC`
        );

        res.status(200).json({
            success: true,
            total: content.length,
            content
        });

    } catch (error) {
        console.error("Get company content error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve company content."
        });
    }
});


// ADMIN: Add company content
router.post("/", verifyToken, async (req, res) => {
    const { section_name, title, description, image_url } = req.body;

    try {
        if (!section_name || !section_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Section name is required."
            });
        }

        const [result] = await pool.query(
            `INSERT INTO company_content
            (section_name, title, description, image_url)
            VALUES (?, ?, ?, ?)`,
            [
                section_name.trim(),
                title || null,
                description || null,
                image_url || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Company content added successfully.",
            content_id: result.insertId
        });

    } catch (error) {
        console.error("Add company content error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to add company content."
        });
    }
});


// ADMIN: Update company content
router.put("/:id", verifyToken, async (req, res) => {
    const contentId = Number(req.params.id);
    const { section_name, title, description, image_url } = req.body;

    if (!Number.isInteger(contentId) || contentId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid content ID."
        });
    }

    if (!section_name || !section_name.trim()) {
        return res.status(400).json({
            success: false,
            message: "Section name is required."
        });
    }

    try {
        const [result] = await pool.query(
            `UPDATE company_content
             SET section_name = ?,
                 title = ?,
                 description = ?,
                 image_url = ?
             WHERE content_id = ?`,
            [
                section_name.trim(),
                title || null,
                description || null,
                image_url || null,
                contentId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Company content not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Company content updated successfully."
        });

    } catch (error) {
        console.error("Update company content error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update company content."
        });
    }
});


// ADMIN: Delete company content
router.delete("/:id", verifyToken, async (req, res) => {
    const contentId = Number(req.params.id);

    if (!Number.isInteger(contentId) || contentId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid content ID."
        });
    }

    try {
        const [result] = await pool.query(
            `DELETE FROM company_content
             WHERE content_id = ?`,
            [contentId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Company content not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Company content deleted successfully."
        });

    } catch (error) {
        console.error("Delete company content error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to delete company content."
        });
    }
});

module.exports = router;

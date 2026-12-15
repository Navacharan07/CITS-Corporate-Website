
const express = require("express");
const { pool } = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

const allowedStatuses = ["Draft", "Published"];

// PUBLIC: Get Published Press Releases (No login required)
router.get("/public", async (req, res) => {
    try {
        const [pressReleases] = await pool.query(
            `SELECT press_id, title, content, publish_date, image_url
             FROM press_releases
             WHERE status = 'Published'
             ORDER BY publish_date DESC, press_id DESC`
        );

        res.status(200).json({
            success: true,
            total: pressReleases.length,
            press_releases: pressReleases
        });

    } catch (error) {
        console.error("Public press releases error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve public press releases."
        });
    }
});

// ADMIN: Get All Press Releases
router.get("/", verifyToken, async (req, res) => {
    try {
        const [pressReleases] = await pool.query(
            "SELECT * FROM press_releases ORDER BY press_id DESC"
        );

        res.status(200).json({
            success: true,
            total: pressReleases.length,
            press_releases: pressReleases
        });

    } catch (error) {
        console.error("Get press releases error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve press releases."
        });
    }
});

// ADMIN: Add Press Release
router.post("/", verifyToken, async (req, res) => {
    const { title, content, publish_date, image_url, status } = req.body;

    if (!title || !title.trim() || !content || !content.trim()) {
        return res.status(400).json({
            success: false,
            message: "Title and content are required."
        });
    }

    const releaseStatus = status || "Draft";

    if (!allowedStatuses.includes(releaseStatus)) {
        return res.status(400).json({
            success: false,
            message: "Status must be Draft or Published."
        });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO press_releases
            (title, content, publish_date, image_url, status)
            VALUES (?, ?, ?, ?, ?)`,
            [
                title.trim(),
                content.trim(),
                publish_date || null,
                image_url || null,
                releaseStatus
            ]
        );

        res.status(201).json({
            success: true,
            message: "Press release added successfully.",
            press_id: result.insertId
        });

    } catch (error) {
        console.error("Add press release error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to add press release."
        });
    }
});

// ADMIN: Update Press Release
router.put("/:id", verifyToken, async (req, res) => {
    const pressId = Number(req.params.id);
    const { title, content, publish_date, image_url, status } = req.body;

    if (!Number.isInteger(pressId) || pressId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid press release ID."
        });
    }

    if (!title || !title.trim() || !content || !content.trim()) {
        return res.status(400).json({
            success: false,
            message: "Title and content are required."
        });
    }

    const releaseStatus = status || "Draft";

    if (!allowedStatuses.includes(releaseStatus)) {
        return res.status(400).json({
            success: false,
            message: "Status must be Draft or Published."
        });
    }

    try {
        const [result] = await pool.query(
            `UPDATE press_releases
             SET title = ?, content = ?, publish_date = ?,
                 image_url = ?, status = ?
             WHERE press_id = ?`,
            [
                title.trim(),
                content.trim(),
                publish_date || null,
                image_url || null,
                releaseStatus,
                pressId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Press release not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Press release updated successfully."
        });

    } catch (error) {
        console.error("Update press release error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update press release."
        });
    }
});

// ADMIN: Delete Press Release
router.delete("/:id", verifyToken, async (req, res) => {
    const pressId = Number(req.params.id);

    if (!Number.isInteger(pressId) || pressId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid press release ID."
        });
    }

    try {
        const [result] = await pool.query(
            "DELETE FROM press_releases WHERE press_id = ?",
            [pressId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Press release not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Press release deleted successfully."
        });

    } catch (error) {
        console.error("Delete press release error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to delete press release."
        });
    }
});

module.exports = router;

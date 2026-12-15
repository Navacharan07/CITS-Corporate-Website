
const express = require("express");
const { pool } = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

const allowedStatuses = [
    "Planning",
    "Ongoing",
    "Completed",
    "On Hold"
];

// PUBLIC: Get all public projects
router.get("/public", async (req, res) => {
    try {
        const [projects] = await pool.query(
            `SELECT
                project_id,
                project_name,
                description,
                technology,
                project_status,
                image_url,
                start_date,
                end_date
             FROM projects
             WHERE project_status IN ('Planning', 'Ongoing', 'Completed')
             ORDER BY project_id DESC`
        );

        return res.status(200).json({
            success: true,
            total: projects.length,
            projects
        });

    } catch (error) {
        console.error("Public projects error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve public projects."
        });
    }
});

// ADMIN: Get all projects
router.get("/", verifyToken, async (req, res) => {
    try {
        const [projects] = await pool.query(
            "SELECT * FROM projects ORDER BY project_id DESC"
        );

        return res.status(200).json({
            success: true,
            total: projects.length,
            projects
        });

    } catch (error) {
        console.error("Get projects error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve projects."
        });
    }
});

// ADMIN: Add new project
router.post("/", verifyToken, async (req, res) => {
    const {
        project_name,
        description,
        technology,
        project_status,
        image_url,
        start_date,
        end_date
    } = req.body;

    if (!project_name || !project_name.trim()) {
        return res.status(400).json({
            success: false,
            message: "Project name is required."
        });
    }

    if (
        project_status &&
        !allowedStatuses.includes(project_status)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid project status."
        });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO projects
            (
                project_name,
                description,
                technology,
                project_status,
                image_url,
                start_date,
                end_date
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                project_name.trim(),
                description || null,
                technology || null,
                project_status || "Planning",
                image_url || null,
                start_date || null,
                end_date || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Project added successfully.",
            project_id: result.insertId
        });

    } catch (error) {
        console.error("Add project error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to add project."
        });
    }
});

// ADMIN: Update project
router.put("/:id", verifyToken, async (req, res) => {
    const projectId = Number(req.params.id);

    const {
        project_name,
        description,
        technology,
        project_status,
        image_url,
        start_date,
        end_date
    } = req.body;

    if (!Number.isInteger(projectId) || projectId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID."
        });
    }

    if (!project_name || !project_name.trim()) {
        return res.status(400).json({
            success: false,
            message: "Project name is required."
        });
    }

    if (
        project_status &&
        !allowedStatuses.includes(project_status)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid project status."
        });
    }

    try {
        const [result] = await pool.query(
            `UPDATE projects
             SET
                project_name = ?,
                description = ?,
                technology = ?,
                project_status = ?,
                image_url = ?,
                start_date = ?,
                end_date = ?
             WHERE project_id = ?`,
            [
                project_name.trim(),
                description || null,
                technology || null,
                project_status || "Planning",
                image_url || null,
                start_date || null,
                end_date || null,
                projectId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project updated successfully."
        });

    } catch (error) {
        console.error("Update project error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to update project."
        });
    }
});

// ADMIN: Delete project
router.delete("/:id", verifyToken, async (req, res) => {
    const projectId = Number(req.params.id);

    if (!Number.isInteger(projectId) || projectId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid project ID."
        });
    }

    try {
        const [result] = await pool.query(
            "DELETE FROM projects WHERE project_id = ?",
            [projectId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully."
        });

    } catch (error) {
        console.error("Delete project error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to delete project."
        });
    }
});

module.exports = router;

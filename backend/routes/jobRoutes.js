
const express = require("express");
const { pool } = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

const allowedStatuses = ["Open", "Closed"];

// PUBLIC: Get Open Job Openings (No login required)
router.get("/public", async (req, res) => {
    try {
        const [jobs] = await pool.query(
            `SELECT job_id, job_title, department, job_type,
                    location, description, requirements,
                    vacancies, posted_at
             FROM job_openings
             WHERE status = 'Open'
             ORDER BY posted_at DESC, job_id DESC`
        );

        res.status(200).json({
            success: true,
            total: jobs.length,
            jobs
        });

    } catch (error) {
        console.error("Public jobs error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve public job openings."
        });
    }
});

// ADMIN: Get All Job Openings
router.get("/", verifyToken, async (req, res) => {
    try {
        const [jobs] = await pool.query(
            "SELECT * FROM job_openings ORDER BY job_id DESC"
        );

        res.status(200).json({
            success: true,
            total: jobs.length,
            jobs
        });

    } catch (error) {
        console.error("Get jobs error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve job openings."
        });
    }
});

// ADMIN: Add New Job
router.post("/", verifyToken, async (req, res) => {
    const {
        job_title,
        department,
        job_type,
        location,
        description,
        requirements,
        vacancies,
        status
    } = req.body;

    if (!job_title || !job_title.trim()) {
        return res.status(400).json({
            success: false,
            message: "Job title is required."
        });
    }

    const jobStatus = status || "Open";
    const vacancyCount = vacancies === undefined ? 1 : Number(vacancies);

    if (!allowedStatuses.includes(jobStatus)) {
        return res.status(400).json({
            success: false,
            message: "Status must be Open or Closed."
        });
    }

    if (!Number.isInteger(vacancyCount) || vacancyCount < 1) {
        return res.status(400).json({
            success: false,
            message: "Vacancies must be a positive whole number."
        });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO job_openings
            (job_title, department, job_type, location,
             description, requirements, vacancies, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                job_title.trim(),
                department || null,
                job_type || null,
                location || null,
                description || null,
                requirements || null,
                vacancyCount,
                jobStatus
            ]
        );

        res.status(201).json({
            success: true,
            message: "Job opening added successfully.",
            job_id: result.insertId
        });

    } catch (error) {
        console.error("Add job error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to add job opening."
        });
    }
});

// ADMIN: Update Job
router.put("/:id", verifyToken, async (req, res) => {
    const jobId = Number(req.params.id);

    const {
        job_title,
        department,
        job_type,
        location,
        description,
        requirements,
        vacancies,
        status
    } = req.body;

    if (!Number.isInteger(jobId) || jobId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid job ID."
        });
    }

    if (!job_title || !job_title.trim()) {
        return res.status(400).json({
            success: false,
            message: "Job title is required."
        });
    }

    const jobStatus = status || "Open";
    const vacancyCount = vacancies === undefined ? 1 : Number(vacancies);

    if (!allowedStatuses.includes(jobStatus)) {
        return res.status(400).json({
            success: false,
            message: "Status must be Open or Closed."
        });
    }

    if (!Number.isInteger(vacancyCount) || vacancyCount < 1) {
        return res.status(400).json({
            success: false,
            message: "Vacancies must be a positive whole number."
        });
    }

    try {
        const [result] = await pool.query(
            `UPDATE job_openings
             SET job_title = ?, department = ?, job_type = ?,
                 location = ?, description = ?, requirements = ?,
                 vacancies = ?, status = ?
             WHERE job_id = ?`,
            [
                job_title.trim(),
                department || null,
                job_type || null,
                location || null,
                description || null,
                requirements || null,
                vacancyCount,
                jobStatus,
                jobId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Job opening not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Job opening updated successfully."
        });

    } catch (error) {
        console.error("Update job error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to update job opening."
        });
    }
});

// ADMIN: Delete Job
router.delete("/:id", verifyToken, async (req, res) => {
    const jobId = Number(req.params.id);

    if (!Number.isInteger(jobId) || jobId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid job ID."
        });
    }

    try {
        const [result] = await pool.query(
            "DELETE FROM job_openings WHERE job_id = ?",
            [jobId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Job opening not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Job opening deleted successfully."
        });

    } catch (error) {
        console.error("Delete job error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to delete job opening."
        });
    }
});

module.exports = router;

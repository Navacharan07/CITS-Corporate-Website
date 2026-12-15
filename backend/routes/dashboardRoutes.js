
const express = require("express");
const { pool } = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

// GET ADMIN DASHBOARD STATISTICS
router.get("/stats", verifyToken, async (req, res) => {
    try {
        const [
            services,
            projects,
            gallery,
            jobs,
            applications,
            enquiries
        ] = await Promise.all([
            pool.query("SELECT COUNT(*) AS total FROM services"),
            pool.query("SELECT COUNT(*) AS total FROM projects"),
            pool.query("SELECT COUNT(*) AS total FROM gallery"),
            pool.query("SELECT COUNT(*) AS total FROM job_openings"),
            pool.query("SELECT COUNT(*) AS total FROM candidate_applications"),
            pool.query("SELECT COUNT(*) AS total FROM enquiries")
        ]);

        res.status(200).json({
            success: true,
            message: "Dashboard statistics retrieved successfully.",
            statistics: {
                total_services: services[0][0].total,
                total_projects: projects[0][0].total,
                total_gallery_images: gallery[0][0].total,
                total_job_openings: jobs[0][0].total,
                total_applications: applications[0][0].total,
                total_enquiries: enquiries[0][0].total
            }
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve dashboard statistics."
        });
    }
});

module.exports = router;


const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const { pool } = require("../db");
const verifyToken = require("../middleware/authMiddleware");

const router = express.Router();

// ========================================
// CONFIGURATION
// ========================================

const uploadDirectory = path.join(
    __dirname,
    "..",
    "private_uploads",
    "candidates"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedStatuses = [
    "Received",
    "Under Review",
    "Shortlisted",
    "Rejected",
    "Selected"
];

// ========================================
// MULTER STORAGE
// ========================================

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        cb(null, crypto.randomUUID() + ".pdf");
    }
});

// ========================================
// PDF UPLOAD CONFIGURATION
// ========================================

const upload = multer({
    storage,

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, cb) => {
        const extension = path.extname(
            file.originalname
        ).toLowerCase();

        if (extension !== ".pdf") {
            return cb(
                new Error("Only PDF files are allowed.")
            );
        }

        cb(null, true);
    }
});

// ========================================
// UPLOAD ERROR HANDLER
// ========================================

function handleCVUpload(req, res, next) {
    upload.single("cv")(req, res, (error) => {
        if (error instanceof multer.MulterError) {
            let message = error.message;

            if (error.code === "LIMIT_FILE_SIZE") {
                message = "CV file must be smaller than 5 MB.";
            }

            if (error.code === "LIMIT_UNEXPECTED_FILE") {
                message = "Invalid upload field. Use the field name cv.";
            }

            return res.status(400).json({
                success: false,
                message
            });
        }

        if (error) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        next();
    });
}

// ========================================
// PUBLIC: CANDIDATE APPLY WITH CV
// POST /api/candidates/apply
// ========================================

router.post("/apply", handleCVUpload, async (req, res) => {
    const {
        job_id,
        full_name,
        email,
        phone,
        cover_letter
    } = req.body;

    let connection;
    let transactionStarted = false;

    try {
        if (!job_id || !full_name?.trim() || !email?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Job ID, full name and email are required."
            });
        }

        if (!Number.isInteger(Number(job_id)) || Number(job_id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid job ID."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload your CV using the cv file field."
            });
        }

        // VERIFY PDF SIGNATURE

        const fileHandle = await fs.promises.open(
            req.file.path,
            "r"
        );

        const header = Buffer.alloc(5);

        try {
            await fileHandle.read(header, 0, 5, 0);
        } finally {
            await fileHandle.close();
        }

        if (header.toString() !== "%PDF-") {
            await fs.promises.unlink(req.file.path);

            return res.status(400).json({
                success: false,
                message: "Invalid PDF file. Please upload a valid PDF."
            });
        }

        connection = await pool.getConnection();

        await connection.beginTransaction();
        transactionStarted = true;

        // CHECK JOB AVAILABILITY

        const [jobs] = await connection.query(
            `SELECT job_id
             FROM job_openings
             WHERE job_id = ?
             AND status = 'Open'`,
            [Number(job_id)]
        );

        if (jobs.length === 0) {
            await connection.rollback();
            transactionStarted = false;

            await fs.promises.unlink(req.file.path);

            return res.status(404).json({
                success: false,
                message: "Job not found or application is closed."
            });
        }

        // INSERT APPLICATION

        const [application] = await connection.query(
            `INSERT INTO candidate_applications
            (
                job_id,
                full_name,
                email,
                phone,
                cover_letter
            )
            VALUES (?, ?, ?, ?, ?)`,
            [
                Number(job_id),
                full_name.trim(),
                email.trim(),
                phone || null,
                cover_letter || null
            ]
        );

        // STORE CV DOCUMENT DETAILS

        const relativePath = path.posix.join(
            "private_uploads",
            "candidates",
            req.file.filename
        );

        const [document] = await connection.query(
            `INSERT INTO candidate_documents
            (
                application_id,
                document_type,
                file_name,
                file_path
            )
            VALUES (?, 'CV', ?, ?)`,
            [
                application.insertId,
                path.basename(req.file.originalname),
                relativePath
            ]
        );

        await connection.commit();
        transactionStarted = false;

        res.status(201).json({
            success: true,
            message: "Job application submitted successfully.",
            application_id: application.insertId,
            document_id: document.insertId
        });

    } catch (error) {
        if (connection && transactionStarted) {
            await connection.rollback();
        }

        if (req.file && fs.existsSync(req.file.path)) {
            await fs.promises.unlink(req.file.path).catch(() => {});
        }

        console.error(
            "Candidate application error:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Unable to submit application."
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
});

// ========================================
// ADMIN: GET ALL APPLICATIONS
// GET /api/candidates
// ========================================

router.get("/", verifyToken, async (req, res) => {
    try {
        const [applications] = await pool.query(
            `SELECT
                a.*,
                j.job_title,

                (
                    SELECT cd.document_id
                    FROM candidate_documents cd
                    WHERE cd.application_id = a.application_id
                    AND cd.document_type = 'CV'
                    ORDER BY cd.document_id DESC
                    LIMIT 1
                ) AS cv_document_id,

                (
                    SELECT cd.file_name
                    FROM candidate_documents cd
                    WHERE cd.application_id = a.application_id
                    AND cd.document_type = 'CV'
                    ORDER BY cd.document_id DESC
                    LIMIT 1
                ) AS cv_file_name

             FROM candidate_applications a

             LEFT JOIN job_openings j
             ON a.job_id = j.job_id

             ORDER BY a.application_id DESC`
        );

        res.status(200).json({
            success: true,
            total: applications.length,
            applications
        });

    } catch (error) {
        console.error(
            "Get applications error:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Unable to retrieve applications."
        });
    }
});

// ========================================
// ADMIN: UPDATE APPLICATION STATUS
// PUT /api/candidates/:id/status
// ========================================

router.put("/:id/status", verifyToken, async (req, res) => {
    const applicationId = Number(req.params.id);
    const { application_status } = req.body;

    if (
        !Number.isInteger(applicationId) ||
        applicationId <= 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid application ID."
        });
    }

    if (!allowedStatuses.includes(application_status)) {
        return res.status(400).json({
            success: false,
            message: "Invalid application status."
        });
    }

    try {
        const [result] = await pool.query(
            `UPDATE candidate_applications
             SET application_status = ?
             WHERE application_id = ?`,
            [
                application_status,
                applicationId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Application not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Application status updated successfully."
        });

    } catch (error) {
        console.error(
            "Update application error:",
            error.message
        );

        res.status(500).json({
            success: false,
            message: "Unable to update application status."
        });
    }
});

// ========================================
// ADMIN: DOWNLOAD CANDIDATE CV
// GET /api/candidates/documents/:documentId/download
// ========================================

router.get(
    "/documents/:documentId/download",
    verifyToken,
    async (req, res) => {
        const documentId = Number(req.params.documentId);

        if (
            !Number.isInteger(documentId) ||
            documentId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid document ID."
            });
        }

        try {
            const [documents] = await pool.query(
                `SELECT *
                 FROM candidate_documents
                 WHERE document_id = ?
                 AND document_type = 'CV'`,
                [documentId]
            );

            if (documents.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "CV document not found."
                });
            }

            const document = documents[0];

            const privateRoot = path.resolve(uploadDirectory);

            const filePath = path.resolve(
                __dirname,
                "..",
                document.file_path
            );

            // PREVENT ACCESS OUTSIDE PRIVATE CV DIRECTORY

            if (!filePath.startsWith(privateRoot + path.sep)) {
                return res.status(403).json({
                    success: false,
                    message: "Invalid file location."
                });
            }

            if (!fs.existsSync(filePath)) {
                return res.status(404).json({
                    success: false,
                    message: "CV file not found on server."
                });
            }

            res.download(
                filePath,
                path.basename(document.file_name)
            );

        } catch (error) {
            console.error(
                "CV download error:",
                error.message
            );

            res.status(500).json({
                success: false,
                message: "Unable to download CV."
            });
        }
    }
);

module.exports = router;

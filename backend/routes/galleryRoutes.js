
const express = require("express");
const { pool } = require("../db");
const verifyToken = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

const allowedMediaTypes = ["image", "video"];

// =====================================
// GALLERY UPLOAD DIRECTORY
// =====================================

const uploadDirectory = path.join(
    __dirname,
    "../uploads/gallery"
);

if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// =====================================
// MULTER STORAGE
// =====================================

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname);

        const filename =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1e9) +
            extension;

        cb(null, filename);
    }
});

// =====================================
// MULTER CONFIGURATION
// =====================================

const upload = multer({
    storage,

    limits: {
        fileSize: 50 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const allowedFormats = [
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "video/mp4",
            "video/webm",
            "video/quicktime"
        ];

        if (allowedFormats.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Unsupported image or video format."));
        }
    }
});

// =====================================
// PUBLIC GALLERY
// =====================================

router.get("/public", async (req, res) => {
    try {
        const [items] = await pool.query(
            "SELECT * FROM gallery ORDER BY gallery_id DESC"
        );

        res.status(200).json({
            success: true,
            total: items.length,
            gallery: items
        });

    } catch (error) {
        console.error("Public Gallery Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch gallery."
        });
    }
});

// =====================================
// ADMIN GET GALLERY
// =====================================

router.get("/", verifyToken, async (req, res) => {
    try {
        const [items] = await pool.query(
            "SELECT * FROM gallery ORDER BY gallery_id DESC"
        );

        res.status(200).json({
            success: true,
            total: items.length,
            gallery: items
        });

    } catch (error) {
        console.error("Admin Gallery Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch gallery."
        });
    }
});

// =====================================
// UPLOAD GALLERY MEDIA
// =====================================


router.post("/upload", (req, res, next) => {
    console.log("UPLOAD ROUTE MATCHED");
    next();
}, verifyToken, (req, res) => {

    console.log("GALLERY UPLOAD HANDLER REACHED");

    upload.single("media")(req, res, (error) => {

        if (error) {
            console.error("Gallery Upload Error:", error);

            return res.status(400).json({
                success: false,
                message: error.message || "Media upload failed."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image or video."
            });
        }

        const mediaType = req.file.mimetype.startsWith("video/")
            ? "video"
            : "image";

        return res.status(200).json({
            success: true,
            message: "Media uploaded successfully.",
            media_url: `/uploads/gallery/${req.file.filename}`,
            media_type: mediaType,
            filename: req.file.filename
        });
    });
});

// =====================================
// ADD GALLERY ITEM
// =====================================

router.post("/", verifyToken, async (req, res) => {
    try {
        const {
            title,
            description,
            media_url,
            media_type
        } = req.body;

        if (!title || !media_url) {
            return res.status(400).json({
                success: false,
                message: "Title and media URL are required."
            });
        }

        if (!allowedMediaTypes.includes(media_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid media type."
            });
        }

        const [result] = await pool.query(
            `INSERT INTO gallery
            (title, description, media_url, media_type)
            VALUES (?, ?, ?, ?)`,
            [
                title,
                description || "",
                media_url,
                media_type
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Gallery item added successfully.",
            gallery_id: result.insertId
        });

    } catch (error) {
        console.error("Add Gallery Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add gallery item."
        });
    }
});

// =====================================
// UPDATE GALLERY ITEM
// =====================================

router.put("/:id", verifyToken, async (req, res) => {
    try {
        const galleryId = Number(req.params.id);

        const {
            title,
            description,
            media_url,
            media_type
        } = req.body;

        if (!Number.isInteger(galleryId) || galleryId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid gallery ID."
            });
        }

        if (!title || !media_url) {
            return res.status(400).json({
                success: false,
                message: "Title and media URL are required."
            });
        }

        if (!allowedMediaTypes.includes(media_type)) {
            return res.status(400).json({
                success: false,
                message: "Invalid media type."
            });
        }

        const [result] = await pool.query(
            `UPDATE gallery
             SET title = ?,
                 description = ?,
                 media_url = ?,
                 media_type = ?
             WHERE gallery_id = ?`,
            [
                title,
                description || "",
                media_url,
                media_type,
                galleryId
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Gallery item not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Gallery item updated successfully."
        });

    } catch (error) {
        console.error("Update Gallery Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update gallery item."
        });
    }
});

// =====================================
// DELETE GALLERY ITEM
// =====================================

router.delete("/:id", verifyToken, async (req, res) => {
    try {
        const galleryId = Number(req.params.id);

        if (!Number.isInteger(galleryId) || galleryId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid gallery ID."
            });
        }

        const [result] = await pool.query(
            "DELETE FROM gallery WHERE gallery_id = ?",
            [galleryId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Gallery item not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Gallery item deleted successfully."
        });

    } catch (error) {
        console.error("Delete Gallery Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete gallery item."
        });
    }
});

module.exports = router;

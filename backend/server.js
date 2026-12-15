
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const { testConnection } = require("./db");

const authRoutes = require("./routes/authRoutes");
const verifyToken = require("./middleware/authMiddleware");

const dashboardRoutes = require("./routes/dashboardRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const projectRoutes = require("./routes/projectRoutes");
const galleryRoutes = require("./routes/galleryRoutes");
const partnerRoutes = require("./routes/partnerRoutes");
const enquiryRoutes = require("./routes/enquiryRoutes");
const companyContentRoutes = require("./routes/companyContentRoutes");
const candidateRoutes = require("./routes/candidateRoutes");

const pressRoutes = require("./routes/pressRoutes");
const jobRoutes = require("./routes/jobRoutes");

const app = express();

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors());

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({
    extended: true,
    limit: "10mb"
}));

// Serve uploaded gallery media
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// =====================================
// GALLERY ROUTE DIAGNOSTICS
// =====================================

console.log("\n========== GALLERY ROUTES ==========");

galleryRoutes.stack.forEach((route) => {
    if (route.route) {
        console.log({
            path: route.route.path,
            methods: Object.keys(route.route.methods)
        });
    }
});

console.log("====================================\n");

// =====================================
// HOME API
// =====================================

app.get("/", (req, res) => {
    res.status(200).send(
        "CITS Corporate Website Backend is Running!"
    );
});

// =====================================
// HEALTH CHECK API
// =====================================

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CITS Backend API is Working!"
    });
});

// =====================================
// AUTHENTICATION APIs
// =====================================

app.use("/api/auth", authRoutes);

// =====================================
// ADMIN DASHBOARD APIs
// =====================================

app.use("/api/admin/dashboard", dashboardRoutes);

// =====================================
// SERVICES MANAGEMENT APIs
// =====================================

app.use("/api/admin/services", serviceRoutes);

// =====================================
// PROJECTS MANAGEMENT APIs
// =====================================

app.use("/api/admin/projects", projectRoutes);

// =====================================
// GALLERY MANAGEMENT APIs
// =====================================

app.use("/api/admin/gallery", galleryRoutes);

// =====================================
// PRESS RELEASE APIs
// =====================================

app.use("/api/admin/press-releases", pressRoutes);

// =====================================
// JOB MANAGEMENT APIs
// =====================================

app.use("/api/admin/jobs", jobRoutes);

// =====================================
// CANDIDATE APIs
// =====================================

app.use("/api/candidates", candidateRoutes);

// =====================================
// CLIENTS AND PARTNERS APIs
// =====================================

app.use("/api/admin/partners", partnerRoutes);

// =====================================
// ENQUIRY APIs
// =====================================

app.use("/api/enquiries", enquiryRoutes);

// =====================================
// COMPANY CONTENT APIs
// =====================================

app.use(
    "/api/admin/company-content",
    companyContentRoutes
);

// =====================================
// PROTECTED ADMIN PROFILE API
// =====================================

app.get("/api/auth/profile", verifyToken, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Admin authentication successful!",
        admin: req.admin
    });
});

// =====================================
// 404 - ROUTE NOT FOUND
// =====================================

app.use((req, res) => {
    console.log(
        "404 API REQUEST:",
        req.method,
        req.originalUrl
    );

    res.status(404).json({
        success: false,
        message: "API route not found.",
        requested_url: req.originalUrl,
        method: req.method
    });
});

// =====================================
// GLOBAL ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
    console.error("SERVER ERROR:", err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal server error."
    });
});

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
    console.log("------------------------------------");
    console.log("CITS Corporate Website Backend");
    console.log(`Server running at http://localhost:${PORT}`);
    console.log("------------------------------------");

    try {
        await testConnection();
    } catch (error) {
        console.error("Database connection failed:", error);
    }
});

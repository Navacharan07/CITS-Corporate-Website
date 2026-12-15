
import axios from "axios";

// ======================================
// CITS BACKEND API CONFIGURATION
// ======================================

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
    timeout: 15000,
    headers: {
        "Content-Type": "application/json"
    }
});

// ======================================
// AUTHORIZATION HEADER
// ======================================

const getAuthConfig = (token) => ({
    headers: {
        Authorization: `Bearer ${token}`
    }
});

// ======================================
// PUBLIC API ENDPOINTS
// ======================================

export const publicAPI = {

    getCompanyContent: () =>
        api.get("/admin/company-content/public"),

    getServices: () =>
        api.get("/admin/services/public"),

    getProjects: () =>
        api.get("/admin/projects/public"),

    getGallery: () =>
        api.get("/admin/gallery/public"),

    getPressReleases: () =>
        api.get("/admin/press-releases/public"),

    getJobs: () =>
        api.get("/admin/jobs/public"),

    getPartners: () =>
        api.get("/admin/partners/public"),

    submitEnquiry: (data) =>
        api.post("/enquiries", data),

    applyForJob: (formData) =>
        api.post("/candidates/apply", formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            },
            timeout: 120000
        })
};

// ======================================
// ADMIN API ENDPOINTS
// ======================================

export const adminAPI = {

    // ADMIN AUTHENTICATION

    login: (data) =>
        api.post("/auth/login", data),

    register: (data) =>
        api.post("/auth/register", data),

    // DASHBOARD STATISTICS

    getDashboardStats: (token) =>
        api.get("/admin/dashboard/stats", getAuthConfig(token)),

    // CANDIDATE MANAGEMENT

    getApplications: (token) =>
        api.get("/candidates", getAuthConfig(token)),

    updateApplicationStatus: (applicationId, status, token) =>
        api.put(
            `/candidates/${applicationId}/status`,
            {
                application_status: status
            },
            getAuthConfig(token)
        ),

    downloadCandidateDocument: (documentId, token) =>
        api.get(
            `/candidates/documents/${documentId}/download`,
            {
                ...getAuthConfig(token),
                responseType: "blob"
            }
        ),

    // ENQUIRY MANAGEMENT

    getEnquiries: (token) =>
        api.get("/enquiries", getAuthConfig(token)),

    updateEnquiryStatus: (enquiryId, status, token) =>
        api.put(
            `/enquiries/${enquiryId}/status`,
            {
                enquiry_status: status
            },
            getAuthConfig(token)
        ),

    // SERVICES MANAGEMENT

    getServices: (token) =>
        api.get("/admin/services", getAuthConfig(token)),

    addService: (data, token) =>
        api.post("/admin/services", data, getAuthConfig(token)),

    updateService: (serviceId, data, token) =>
        api.put(
            `/admin/services/${serviceId}`,
            data,
            getAuthConfig(token)
        ),

    deleteService: (serviceId, token) =>
        api.delete(
            `/admin/services/${serviceId}`,
            getAuthConfig(token)
        ),

    // PROJECTS MANAGEMENT

    getProjects: (token) =>
        api.get("/admin/projects", getAuthConfig(token)),

    addProject: (data, token) =>
        api.post("/admin/projects", data, getAuthConfig(token)),

    updateProject: (projectId, data, token) =>
        api.put(
            `/admin/projects/${projectId}`,
            data,
            getAuthConfig(token)
        ),

    deleteProject: (projectId, token) =>
        api.delete(
            `/admin/projects/${projectId}`,
            getAuthConfig(token)
        ),

    // GALLERY MANAGEMENT

    getGallery: (token) =>
        api.get("/admin/gallery", getAuthConfig(token)),

    addGallery: (data, token) =>
        api.post("/admin/gallery", data, getAuthConfig(token)),

    updateGallery: (galleryId, data, token) =>
        api.put(
            `/admin/gallery/${galleryId}`,
            data,
            getAuthConfig(token)
        ),

    deleteGallery: (galleryId, token) =>
        api.delete(
            `/admin/gallery/${galleryId}`,
            getAuthConfig(token)
        ),

    uploadGalleryMedia: (formData, token) =>
        api.post("/admin/gallery/upload", formData, {
            headers: {
                Authorization: `Bearer ${token}`
            },
            timeout: 120000
        }),

    // PRESS RELEASE MANAGEMENT

    getPressReleases: (token) =>
        api.get("/admin/press-releases", getAuthConfig(token)),

    addPressRelease: (data, token) =>
        api.post("/admin/press-releases", data, getAuthConfig(token)),

    updatePressRelease: (pressId, data, token) =>
        api.put(
            `/admin/press-releases/${pressId}`,
            data,
            getAuthConfig(token)
        ),

    deletePressRelease: (pressId, token) =>
        api.delete(
            `/admin/press-releases/${pressId}`,
            getAuthConfig(token)
        ),

    // JOB OPENINGS MANAGEMENT

    getJobs: (token) =>
        api.get("/admin/jobs", getAuthConfig(token)),

    addJob: (data, token) =>
        api.post("/admin/jobs", data, getAuthConfig(token)),

    updateJob: (jobId, data, token) =>
        api.put(
            `/admin/jobs/${jobId}`,
            data,
            getAuthConfig(token)
        ),

    deleteJob: (jobId, token) =>
        api.delete(
            `/admin/jobs/${jobId}`,
            getAuthConfig(token)
        ),

    // CLIENTS AND PARTNERS MANAGEMENT

    getPartners: (token) =>
        api.get("/admin/partners", getAuthConfig(token)),

    addPartner: (data, token) =>
        api.post("/admin/partners", data, getAuthConfig(token)),

    updatePartner: (partnerId, data, token) =>
        api.put(
            `/admin/partners/${partnerId}`,
            data,
            getAuthConfig(token)
        ),

    deletePartner: (partnerId, token) =>
        api.delete(
            `/admin/partners/${partnerId}`,
            getAuthConfig(token)
        ),

    // COMPANY CONTENT MANAGEMENT

    getCompanyContent: (token) =>
        api.get("/admin/company-content", getAuthConfig(token)),

    addCompanyContent: (data, token) =>
        api.post(
            "/admin/company-content",
            data,
            getAuthConfig(token)
        ),

    updateCompanyContent: (contentId, data, token) =>
        api.put(
            `/admin/company-content/${contentId}`,
            data,
            getAuthConfig(token)
        ),

    deleteCompanyContent: (contentId, token) =>
        api.delete(
            `/admin/company-content/${contentId}`,
            getAuthConfig(token)
        )
};

// ======================================
// EXPORT AXIOS INSTANCE
// ======================================

export default api;

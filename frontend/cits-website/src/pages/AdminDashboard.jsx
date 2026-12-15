
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    LayoutDashboard, Users, Search, Download, LogOut, RefreshCw,
    Briefcase, Mail, MessageSquare, Inbox, Pencil, Trash2,
    Save, FolderKanban, X, Menu, ChevronRight, CheckCircle,
    Clock, AlertCircle, Settings, Image as ImageIcon, Newspaper, BriefcaseBusiness, Handshake, FileText
} from "lucide-react";
import { adminAPI } from "../services/api";
import ContentManagement from "./ContentManagement";

const APPLICATION_STATUSES = [
    "Received", "Under Review", "Shortlisted", "Rejected", "Selected"
];

const ENQUIRY_STATUSES = ["New", "In Progress", "Resolved"];
const PROJECT_STATUSES = ["Planning", "Ongoing", "Completed", "On Hold"];

const EMPTY_SERVICE = {
    service_name: "",
    description: "",
    icon: "",
    image_url: "",
    is_active: true
};

const EMPTY_PROJECT = {
    project_name: "",
    description: "",
    technology: "",
    project_status: "Planning",
    image_url: "",
    start_date: "",
    end_date: ""
};

const getArray = (response, keys = []) => {
    const data = response?.data;

    for (const key of keys) {
        if (Array.isArray(data?.[key])) return data[key];
    }

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.results)) return data.results;

    return [];
};

const getId = (item) =>
    item?.id ??
    item?.project_id ??
    item?.service_id ??
    item?.application_id ??
    item?.candidate_id ??
    item?.enquiry_id;

const formatDate = (date) => {
    if (!date) return "-";
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime())
        ? "-"
        : parsed.toLocaleDateString("en-IN");
};

const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (["selected", "resolved", "completed", "active"].includes(value)) {
        return "status-success";
    }

    if (["rejected", "on hold", "inactive"].includes(value)) {
        return "status-danger";
    }

    if (["shortlisted", "ongoing", "in progress"].includes(value)) {
        return "status-info";
    }

    return "status-warning";
};

function EmptyState({ message }) {
    return (
        <div className="empty-state">
            <Inbox size={38} />
            <p>{message}</p>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, color, subtitle }) {
    return (
        <div className="stat-card">
            <div className="stat-content">
                <span className="stat-title">{title}</span>
                <h2>{value}</h2>
                <span className="stat-subtitle">{subtitle}</span>
            </div>
            <div className="stat-icon" style={{ color, background: `${color}15` }}>
                <Icon size={25} />
            </div>
        </div>
    );
}

function SectionHeading({ title, description, icon: Icon }) {
    return (
        <div className="section-heading">
            <div className="section-heading-icon">
                <Icon size={22} />
            </div>
            <div>
                <h2>{title}</h2>
                <p>{description}</p>
            </div>
        </div>
    );
}

export default function AdminDashboard() {
    const navigate = useNavigate();

    const token = localStorage.getItem("cits_admin_token");

    const storedAdmin = (() => {
        try {
            return JSON.parse(localStorage.getItem("cits_admin") || "{}");
        } catch {
            return {};
        }
    })();

    const adminName =
        storedAdmin.name ||
        storedAdmin.admin_name ||
        storedAdmin.full_name ||
        storedAdmin.email ||
        "Administrator";

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [applications, setApplications] = useState([]);
    const [enquiries, setEnquiries] = useState([]);
    const [services, setServices] = useState([]);
    const [projects, setProjects] = useState([]);
    const [, setStats] = useState({});

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [applicationSearch, setApplicationSearch] = useState("");
    const [enquirySearch, setEnquirySearch] = useState("");
    const [serviceSearch, setServiceSearch] = useState("");
    const [projectSearch, setProjectSearch] = useState("");

    const [serviceForm, setServiceForm] = useState(EMPTY_SERVICE);
    const [editingServiceId, setEditingServiceId] = useState(null);
    const [savingService, setSavingService] = useState(false);

    const [projectForm, setProjectForm] = useState(EMPTY_PROJECT);
    const [editingProjectId, setEditingProjectId] = useState(null);
    const [savingProject, setSavingProject] = useState(false);
    const [overdueProjects, setOverdueProjects] = useState([]);
    useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdue = projects.filter((project) => {
        if (!project.end_date) return false;

        if (
            String(project.project_status).toLowerCase() === "completed"
        ) {
            return false;
        }

        const endDate = new Date(project.end_date);
        endDate.setHours(0, 0, 0, 0);

        return endDate < today;
    });

    setOverdueProjects(overdue);
}, [projects]);

    const [activeSection, setActiveSection] = useState("overview");

    const handleLogout = () => {
        localStorage.removeItem("cits_admin_token");
        localStorage.removeItem("cits_admin");
        navigate("/admin/login", { replace: true });
    };

    const loadDashboard = useCallback(async () => {
        if (!token) {
            setLoading(false);
            navigate("/admin/login", { replace: true });
            return;
        }

        setError("");
        setRefreshing(true);

        try {
            const results = await Promise.allSettled([
                adminAPI.getDashboardStats(token),
                adminAPI.getApplications(token),
                adminAPI.getEnquiries(token),
                adminAPI.getServices(token),
                adminAPI.getProjects(token)
            ]);

            const [
                statsResult,
                applicationsResult,
                enquiriesResult,
                servicesResult,
                projectsResult
            ] = results;

            if (statsResult.status === "fulfilled") {
                const data = statsResult.value.data;
                setStats(data?.stats || data?.data || data || {});
            } else {
                console.error("Dashboard statistics:", statsResult.reason);
            }

            if (applicationsResult.status === "fulfilled") {
                setApplications(
                    getArray(applicationsResult.value, ["applications", "candidates"])
                );
            } else {
                console.error("Applications:", applicationsResult.reason);
            }

            if (enquiriesResult.status === "fulfilled") {
                setEnquiries(getArray(enquiriesResult.value, ["enquiries"]));
            } else {
                console.error("Enquiries:", enquiriesResult.reason);
            }

            if (servicesResult.status === "fulfilled") {
                setServices(getArray(servicesResult.value, ["services"]));
            } else {
                console.error("Services:", servicesResult.reason);
            }

            if (projectsResult.status === "fulfilled") {
                setProjects(getArray(projectsResult.value, ["projects"]));
            } else {
                console.error("Projects:", projectsResult.reason);
            }
        } catch (err) {
            console.error("Dashboard loading error:", err);
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, navigate]);

    useEffect(() => {
        Promise.resolve().then(loadDashboard);
    }, [loadDashboard]);

    const filteredApplications = useMemo(() => {
        const search = applicationSearch.toLowerCase();

        return applications.filter((item) =>
            [
                item.full_name,
                item.email,
                item.phone,
                item.application_status
            ].filter(Boolean).join(" ").toLowerCase().includes(search)
        );
    }, [applications, applicationSearch]);

    const filteredEnquiries = useMemo(() => {
        const search = enquirySearch.toLowerCase();

        return enquiries.filter((item) =>
            [
                item.full_name,
                item.email,
                item.phone,
                item.message,
                item.enquiry_status
            ].filter(Boolean).join(" ").toLowerCase().includes(search)
        );
    }, [enquiries, enquirySearch]);

    const filteredServices = useMemo(() => {
        const search = serviceSearch.toLowerCase();

        return services.filter((item) =>
            [
                item.service_name,
                item.description,
                item.icon
            ].filter(Boolean).join(" ").toLowerCase().includes(search)
        );
    }, [services, serviceSearch]);

    const filteredProjects = useMemo(() => {
        const search = projectSearch.toLowerCase();

        return projects.filter((item) =>
            [
                item.project_name,
                item.description,
                item.technology,
                item.project_status
            ].filter(Boolean).join(" ").toLowerCase().includes(search)
        );
    }, [projects, projectSearch]);

    const updateApplicationStatus = async (id, status) => {
        try {
            await adminAPI.updateApplicationStatus(id, status, token);

            setApplications((previous) =>
                previous.map((item) =>
                    getId(item) === id
                        ? { ...item, application_status: status }
                        : item
                )
            );

            setSuccess("Application status updated successfully.");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update application status."
            );
        }
    };

    const downloadCV = async (application) => {
        try {
            const documentId =
                application.document_id ||
                application.candidate_document_id ||
                application.cv_document_id;

            if (!documentId) {
                setError("CV document ID was not found for this application.");
                return;
            }

            const response = await adminAPI.downloadCandidateDocument(
                documentId,
                token
            );

            const blob = new Blob([response.data]);
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = application.cv_filename || "candidate-cv.pdf";

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to download candidate CV."
            );
        }
    };

    const updateEnquiryStatus = async (id, status) => {
        try {
            await adminAPI.updateEnquiryStatus(id, status, token);

            setEnquiries((previous) =>
                previous.map((item) =>
                    getId(item) === id
                        ? { ...item, enquiry_status: status }
                        : item
                )
            );

            setSuccess("Enquiry status updated successfully.");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update enquiry status."
            );
        }
    };

    const handleServiceInput = (event) => {
        const { name, value, type, checked } = event.target;

        setServiceForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    const resetServiceForm = () => {
        setServiceForm(EMPTY_SERVICE);
        setEditingServiceId(null);
    };

    const editService = (service) => {
        setServiceForm({
            service_name: service.service_name || "",
            description: service.description || "",
            icon: service.icon || "",
            image_url: service.image_url || "",
            is_active: service.is_active === 1 || service.is_active === true
        });

        setEditingServiceId(getId(service));

        document.getElementById("service-management")?.scrollIntoView({
            behavior: "smooth"
        });
    };

    const saveService = async (event) => {
        event.preventDefault();

        if (!serviceForm.service_name.trim()) {
            setError("Please enter a service name.");
            return;
        }

        try {
            setSavingService(true);
            setError("");

            if (editingServiceId) {
                await adminAPI.updateService(editingServiceId, serviceForm, token);
                setSuccess("Service updated successfully.");
            } else {
                await adminAPI.addService(serviceForm, token);
                setSuccess("Service added successfully.");
            }

            resetServiceForm();
            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to save service."
            );
        } finally {
            setSavingService(false);
        }
    };

    const deleteService = async (service) => {
        const id = getId(service);

        if (!window.confirm(
            `Are you sure you want to delete "${service.service_name}"?`
        )) return;

        try {
            await adminAPI.deleteService(id, token);

            setServices((previous) =>
                previous.filter((item) => getId(item) !== id)
            );

            if (editingServiceId === id) resetServiceForm();

            setSuccess("Service deleted successfully.");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to delete service."
            );
        }
    };

    const handleProjectInput = (event) => {
        const { name, value } = event.target;

        setProjectForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetProjectForm = () => {
        setProjectForm(EMPTY_PROJECT);
        setEditingProjectId(null);
    };

    const editProject = (project) => {
        setProjectForm({
            project_name: project.project_name || "",
            description: project.description || "",
            technology: project.technology || "",
            project_status: project.project_status || "Planning",
            image_url: project.image_url || "",
            start_date: project.start_date
                ? String(project.start_date).slice(0, 10)
                : "",
            end_date: project.end_date
                ? String(project.end_date).slice(0, 10)
                : ""
        });

        setEditingProjectId(getId(project));

        document.getElementById("project-management")?.scrollIntoView({
            behavior: "smooth"
        });
    };

    const saveProject = async (event) => {
        event.preventDefault();

        if (!projectForm.project_name.trim()) {
            setError("Please enter a project name.");
            return;
        }

        try {
            setSavingProject(true);
            setError("");

            const payload = {
                ...projectForm,
                project_name: projectForm.project_name.trim()
            };

            if (editingProjectId) {
                await adminAPI.updateProject(editingProjectId, payload, token);
                setSuccess("Project updated successfully.");
            } else {
                await adminAPI.addProject(payload, token);
                setSuccess("Project added successfully.");
            }

            resetProjectForm();
            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save project. Check your backend project fields."
            );
        } finally {
            setSavingProject(false);
        }
    };

    const deleteProject = async (project) => {
        const id = getId(project);

        if (!window.confirm(
            `Are you sure you want to delete "${project.project_name}"?`
        )) return;

        try {
            await adminAPI.deleteProject(id, token);

            setProjects((previous) =>
                previous.filter((item) => getId(item) !== id)
            );

            if (editingProjectId === id) resetProjectForm();

            setSuccess("Project deleted successfully.");
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to delete project."
            );
        }
    };

    const navigationItems = [
        { key: "overview", label: "Dashboard", icon: LayoutDashboard },
        { key: "applications", label: "Applications", icon: Users, count: applications.length },
        { key: "enquiries", label: "Enquiries", icon: MessageSquare, count: enquiries.length },
        { key: "services", label: "Services", icon: Briefcase, count: services.length },
        { key: "projects", label: "Projects", icon: FolderKanban, count: projects.length },
        { key: "gallery", label: "Gallery", icon: ImageIcon },
        { key: "press", label: "Press Releases", icon: Newspaper },
        { key: "jobs", label: "Job Openings", icon: BriefcaseBusiness },
        { key: "partners", label: "Clients & Partners", icon: Handshake },
        { key: "company", label: "Company Content", icon: FileText }
    ];
    

    const activeLabel =
        navigationItems.find((item) => item.key === activeSection)?.label ||
        "Dashboard";

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="loading-spinner">
                    <RefreshCw size={30} />
                </div>
                <h3>Loading Admin Dashboard</h3>
                <p>Please wait while we load your dashboard data.</p>
                <style>{dashboardStyles}</style>
            </div>
        );
    }

    return (
        <div className="admin-layout">
            <style>{dashboardStyles}</style>

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
                <div className="brand-area">
                    <div className="brand-logo">C</div>
                    <div className="brand-text">
                        <h2>CITS</h2>
                        <span>ADMINISTRATION</span>
                    </div>
                    <button
                        className="mobile-close"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close navigation"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="sidebar-divider" />

                <p className="nav-label">MAIN MENU</p>

                <nav className="sidebar-nav">
                    {navigationItems.map(({ key, label, icon: Icon, count }) => (
                        <button
                            key={key}
                            className={`nav-item ${activeSection === key ? "active" : ""}`}
                            onClick={() => {
                                setActiveSection(key);
                                setSidebarOpen(false);
                            }}
                        >
                            <Icon size={19} />
                            <span>{label}</span>
                            {count !== undefined && (
                                <span className="nav-count">{count}</span>
                            )}
                            {activeSection === key && (
                                <ChevronRight size={16} className="nav-arrow" />
                            )}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="admin-profile">
                        <div className="profile-avatar">
                            {String(adminName).charAt(0).toUpperCase()}
                        </div>
                        <div className="profile-info">
                            <strong>{adminName}</strong>
                            <span>Administrator</span>
                        </div>
                    </div>
                    <button className="sidebar-logout" onClick={handleLogout}>
                        <LogOut size={18} />
                        <span>Sign Out</span>
                    </button>
                </div>
            </aside>

            <div className="admin-main">
                <header className="top-header">
                    <div className="header-left">
                        <button
                            className="mobile-menu"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open navigation"
                        >
                            <Menu size={22} />
                        </button>
                        <div>
                            <div className="breadcrumb">
                                <span>Admin</span>
                                <ChevronRight size={14} />
                                <strong>{activeLabel}</strong>
                            </div>
                            <h1>{activeLabel}</h1>
                        </div>
                    </div>

                    <div className="header-actions">
                        <div className="welcome-text">
                            <span>Welcome back,</span>
                            <strong>{adminName}</strong>
                        </div>
                        <button
                            className="header-button refresh-button"
                            onClick={loadDashboard}
                            disabled={refreshing}
                        >
                            <RefreshCw
                                size={16}
                                className={refreshing ? "spinning" : ""}
                            />
                            <span>{refreshing ? "Refreshing..." : "Refresh"}</span>
                        </button>
                        <button className="header-button logout-button" onClick={handleLogout}>
                            <LogOut size={16} />
                            <span>Logout</span>
                        </button>
                    </div>
                </header>

                <main className="dashboard-content">
                    <div className="page-intro">
                        <div>
                            <h2>
                                {activeSection === "overview"
                                    ? "Dashboard Overview"
                                    : activeLabel + " Management"}
                            </h2>
                            <p>
                                {activeSection === "overview"
                                    ? "Here's what's happening with your CITS website today."
                                    : `Manage and monitor your website ${activeLabel.toLowerCase()}.`}
                            </p>
                        </div>
                        <div className="date-display">
                            <Clock size={16} />
                            {new Date().toLocaleDateString("en-IN", {
                                weekday: "short",
                                day: "numeric",
                                month: "short",
                                year: "numeric"
                            })}
                        </div>
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            <AlertCircle size={19} />
                            <span>{error}</span>
                            <button onClick={() => setError("")} aria-label="Dismiss error">
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {success && (
                        <div className="alert alert-success">
                            <CheckCircle size={19} />
                            <span>{success}</span>
                            <button onClick={() => setSuccess("")} aria-label="Dismiss success">
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {activeSection === "overview" && (
                        <>
                            <div className="stats-grid">
                                <StatCard
                                    title="Total Applications"
                                    value={applications.length}
                                    icon={Users}
                                    color="#2563eb"
                                    subtitle="Candidate submissions"
                                />
                                <StatCard
                                    title="Total Enquiries"
                                    value={enquiries.length}
                                    icon={Mail}
                                    color="#0891b2"
                                    subtitle="Website enquiries"
                                />
                                <StatCard
                                    title="Total Services"
                                    value={services.length}
                                    icon={Briefcase}
                                    color="#7c3aed"
                                    subtitle="Listed services"
                                />
                                <StatCard
                                    title="Total Projects"
                                    value={projects.length}
                                    icon={FolderKanban}
                                    color="#059669"
                                    subtitle="Company projects"
                                />
                            </div>

                            <div className="overview-grid">
                                <section className="panel summary-panel">
                                    <div className="panel-heading">
                                        <div>
                                            <h3>Quick Summary</h3>
                                            <p>Current website activity at a glance</p>
                                        </div>
                                        <div className="panel-heading-icon">
                                            <LayoutDashboard size={20} />
                                        </div>
                                    </div>

                                    <div className="summary-list">
                                        <div className="summary-row">
                                            <div className="summary-label">
                                                <span className="summary-dot blue-dot" />
                                                Applications received
                                            </div>
                                            <strong>{applications.length}</strong>
                                        </div>
                                        <div className="summary-row">
                                            <div className="summary-label">
                                                <span className="summary-dot cyan-dot" />
                                                Enquiries received
                                            </div>
                                            <strong>{enquiries.length}</strong>
                                        </div>
                                        <div className="summary-row">
                                            <div className="summary-label">
                                                <span className="summary-dot purple-dot" />
                                                Active services
                                            </div>
                                            <strong>
                                                {services.filter((item) =>
                                                    item.is_active === 1 || item.is_active === true
                                                ).length}
                                            </strong>
                                        </div>
                                        <div className="summary-row">
                                            <div className="summary-label">
                                                <span className="summary-dot green-dot" />
                                                Total projects
                                            </div>
                                            <strong>{projects.length}</strong>
                                        </div>
                                    </div>
                                </section>

                                <section className="panel activity-panel">
                                    <div className="panel-heading">
                                        <div>
                                            <h3>Quick Navigation</h3>
                                            <p>Go directly to a management section</p>
                                        </div>
                                        <div className="panel-heading-icon">
                                            <Settings size={20} />
                                        </div>
                                    </div>

                                    <div className="quick-links">
                                        {navigationItems.slice(1).map(({ key, label, icon: Icon, count }) => (
                                            <button
                                                key={key}
                                                className="quick-link"
                                                onClick={() => setActiveSection(key)}
                                            >
                                                <span className="quick-link-icon">
                                                    <Icon size={19} />
                                                </span>
                                                <span className="quick-link-text">
                                                    <strong>{label}</strong>
                                                    <small>{count} records</small>
                                                </span>
                                                <ChevronRight size={17} />
                                            </button>
                                        ))}
                                    </div>
                                </section>
                            </div>
                        </>
                    )}

                    {activeSection === "applications" && (
                        <section className="panel">
                            <SectionHeading
                                title="Candidate Applications"
                                description="Review candidate submissions and update their application status."
                                icon={Users}
                            />

                            <div className="table-toolbar">
                                <div className="search-box">
                                    <Search size={18} />
                                    <input
                                        placeholder="Search by name, email, phone or status..."
                                        value={applicationSearch}
                                        onChange={(e) => setApplicationSearch(e.target.value)}
                                    />
                                    {applicationSearch && (
                                        <button onClick={() => setApplicationSearch("")}>
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>
                                <span className="record-count">
                                    {filteredApplications.length} applications
                                </span>
                            </div>

                            <div className="table-wrap">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            {["Candidate", "Email", "Phone", "Applied On", "Status", "CV"].map((heading) => (
                                                <th key={heading}>{heading}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredApplications.map((application) => (
                                            <tr key={getId(application)}>
                                                <td>
                                                    <strong>{application.full_name || "-"}</strong>
                                                </td>
                                                <td>{application.email || "-"}</td>
                                                <td>{application.phone || "-"}</td>
                                                <td>{formatDate(application.submitted_at || application.created_at || application.applied_at || application.application_date)}</td>
                                                <td>
                                                    <select
                                                        className={`status-select ${getStatusClass(application.application_status || "Received")}`}
                                                        value={application.application_status || "Received"}
                                                        onChange={(e) =>
                                                            updateApplicationStatus(getId(application), e.target.value)
                                                        }
                                                    >
                                                        {APPLICATION_STATUSES.map((status) => (
                                                            <option key={status} value={status}>{status}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                                <td>
                                                    <button
                                                        className="action-button action-primary"
                                                        onClick={() => downloadCV(application)}
                                                    >
                                                        <Download size={15} />
                                                        Download
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {filteredApplications.length === 0 && (
                                    <EmptyState message="No applications found." />
                                )}
                            </div>
                        </section>
                    )}

                    {activeSection === "enquiries" && (
                        <section className="panel">
                            <SectionHeading
                                title="Enquiry Management"
                                description="View website enquiries and manage their progress."
                                icon={MessageSquare}
                            />

                            <div className="table-toolbar">
                                <div className="search-box">
                                    <Search size={18} />
                                    <input
                                        placeholder="Search enquiries..."
                                        value={enquirySearch}
                                        onChange={(e) => setEnquirySearch(e.target.value)}
                                    />
                                    {enquirySearch && (
                                        <button onClick={() => setEnquirySearch("")}>
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>
                                <span className="record-count">
                                    {filteredEnquiries.length} enquiries
                                </span>
                            </div>

                            <div className="table-wrap">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            {["Name", "Email", "Phone", "Message", "Date", "Status"].map((heading) => (
                                                <th key={heading}>{heading}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredEnquiries.map((enquiry) => (
                                            <tr key={getId(enquiry)}>
                                                <td><strong>{enquiry.full_name || "-"}</strong></td>
                                                <td>{enquiry.email || "-"}</td>
                                                <td>{enquiry.phone || "-"}</td>
                                                <td className="message-cell">{enquiry.message || "-"}</td>
                                                <td>{formatDate(enquiry.submitted_at)}</td>
                                                <td>
                                                    <select
                                                        className={`status-select ${getStatusClass(enquiry.enquiry_status || "New")}`}
                                                        value={enquiry.enquiry_status || "New"}
                                                        onChange={(e) =>
                                                            updateEnquiryStatus(getId(enquiry), e.target.value)
                                                        }
                                                    >
                                                        {ENQUIRY_STATUSES.map((status) => (
                                                            <option key={status} value={status}>{status}</option>
                                                        ))}
                                                    </select>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {filteredEnquiries.length === 0 && (
                                    <EmptyState message="No enquiries found." />
                                )}
                            </div>
                        </section>
                    )}

                    {activeSection === "services" && (
                        <>
                            <section className="panel" id="service-management">
                                <SectionHeading
                                    title={editingServiceId ? "Edit Service" : "Add New Service"}
                                    description="Create or update the services displayed on your public website."
                                    icon={Briefcase}
                                />

                                <form onSubmit={saveService}>
                                    <div className="form-grid">
                                        <div className="form-field">
                                            <label>Service Name *</label>
                                            <input
                                                name="service_name"
                                                placeholder="Enter service name"
                                                value={serviceForm.service_name}
                                                onChange={handleServiceInput}
                                                required
                                            />
                                        </div>
                                        <div className="form-field">
                                            <label>Icon Name</label>
                                            <input
                                                name="icon"
                                                placeholder="Enter icon name"
                                                value={serviceForm.icon}
                                                onChange={handleServiceInput}
                                            />
                                        </div>
                                        <div className="form-field full-width">
                                            <label>Image URL</label>
                                            <input
                                                name="image_url"
                                                placeholder="Enter service image URL"
                                                value={serviceForm.image_url}
                                                onChange={handleServiceInput}
                                            />
                                        </div>
                                        <div className="form-field full-width">
                                            <label>Description</label>
                                            <textarea
                                                name="description"
                                                placeholder="Enter service description"
                                                value={serviceForm.description}
                                                onChange={handleServiceInput}
                                                rows={4}
                                            />
                                        </div>
                                    </div>

                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            name="is_active"
                                            checked={serviceForm.is_active}
                                            onChange={handleServiceInput}
                                        />
                                        <span>Active Service</span>
                                    </label>

                                    <div className="form-actions">
                                        <button
                                            className="action-button action-primary"
                                            type="submit"
                                            disabled={savingService}
                                        >
                                            <Save size={16} />
                                            {savingService
                                                ? "Saving..."
                                                : editingServiceId
                                                    ? "Update Service"
                                                    : "Add Service"}
                                        </button>

                                        {editingServiceId && (
                                            <button
                                                type="button"
                                                className="action-button action-secondary"
                                                onClick={resetServiceForm}
                                            >
                                                <X size={16} /> Cancel
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </section>

                            <section className="panel">
                                <div className="table-section-heading">
                                    <div>
                                        <h3>All Services</h3>
                                        <p>Manage your website service listings.</p>
                                    </div>
                                    <span className="record-count">{services.length} total</span>
                                </div>

                                <div className="table-toolbar">
                                    <div className="search-box">
                                        <Search size={18} />
                                        <input
                                            placeholder="Search services..."
                                            value={serviceSearch}
                                            onChange={(e) => setServiceSearch(e.target.value)}
                                        />
                                        {serviceSearch && (
                                            <button onClick={() => setServiceSearch("")}>
                                                <X size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="table-wrap">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                {["ID", "Service", "Description", "Status", "Actions"].map((heading) => (
                                                    <th key={heading}>{heading}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredServices.map((service, index) => (
                                                <tr key={getId(service)}>
                                                    <td>{index + 1}</td>
                                                    <td><strong>{service.service_name}</strong></td>
                                                    <td className="description-cell">{service.description || "-"}</td>
                                                    <td>
                                                        <span className={`status-badge ${
                                                            service.is_active === 1 || service.is_active === true
                                                                ? "status-success"
                                                                : "status-danger"
                                                        }`}>
                                                            {service.is_active === 1 || service.is_active === true
                                                                ? "Active"
                                                                : "Inactive"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="row-actions">
                                                            <button
                                                                className="icon-action edit-action"
                                                                onClick={() => editService(service)}
                                                                title="Edit service"
                                                            >
                                                                <Pencil size={16} />
                                                            </button>
                                                            <button
                                                                className="icon-action delete-action"
                                                                onClick={() => deleteService(service)}
                                                                title="Delete service"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {filteredServices.length === 0 && (
                                        <EmptyState message="No services found." />
                                    )}
                                </div>
                            </section>
                        </>
                    )}
                

                    {activeSection === "projects" && (
                        <>   

                            {overdueProjects.length > 0 && (
    <div style={{
        background: "#fff3cd",
        border: "1px solid #ffc107",
        borderRadius: "8px",
        padding: "16px",
        margin: "15px 0"
    }}>
        <h3 style={{ color: "#856404" }}>
            ⚠️ Project Deadline Notifications
        </h3>

        {overdueProjects.map((project) => (
            <div key={getId(project)} style={{ marginTop: "10px" }}>
                <strong>{project.project_name}</strong>
                <p>
                    Deadline exceeded! End Date:{" "}
                    {formatDate(project.end_date)}
                </p>
                <p>Please update the project status.</p>
            </div>
        ))}
    </div>
)}
                            <section className="panel" id="project-management">
                                <SectionHeading
                                    title={editingProjectId ? "Edit Project" : "Add New Project"}
                                    description="Add or update company projects and their details."
                                    icon={FolderKanban}
                                />

                                <form onSubmit={saveProject}>
                                    <div className="form-grid">
                                        <div className="form-field">
                                            <label>Project Name *</label>
                                            <input
                                                name="project_name"
                                                placeholder="Enter project name"
                                                value={projectForm.project_name}
                                                onChange={handleProjectInput}
                                                required
                                            />
                                        </div>
                                        <div className="form-field">
                                            <label>Technologies Used</label>
                                            <input
                                                name="technology"
                                                placeholder="e.g. React, Node.js, MySQL"
                                                value={projectForm.technology}
                                                onChange={handleProjectInput}
                                            />
                                        </div>
                                        <div className="form-field">
                                            <label>Project Status</label>
                                            <select
                                                name="project_status"
                                                value={projectForm.project_status}
                                                onChange={handleProjectInput}
                                            >
                                                {PROJECT_STATUSES.map((status) => (
                                                    <option key={status} value={status}>{status}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="form-field">
                                            <label>Project Image URL</label>
                                            <input
                                                name="image_url"
                                                placeholder="Enter project image URL"
                                                value={projectForm.image_url}
                                                onChange={handleProjectInput}
                                            />
                                        </div>
                                        <div className="form-field">
                                            <label>Start Date</label>
                                            <input
                                                type="date"
                                                name="start_date"
                                                value={projectForm.start_date}
                                                onChange={handleProjectInput}
                                            />
                                        </div>
                                        <div className="form-field">
                                            <label>End Date</label>
                                            <input
                                                type="date"
                                                name="end_date"
                                                value={projectForm.end_date}
                                                onChange={handleProjectInput}
                                            />
                                        </div>
                                        <div className="form-field full-width">
                                            <label>Project Description</label>
                                            <textarea
                                                name="description"
                                                placeholder="Enter project description"
                                                value={projectForm.description}
                                                onChange={handleProjectInput}
                                                rows={4}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-actions">
                                        <button
                                            type="submit"
                                            className="action-button action-primary"
                                            disabled={savingProject}
                                        >
                                            <Save size={16} />
                                            {savingProject
                                                ? "Saving..."
                                                : editingProjectId
                                                    ? "Update Project"
                                                    : "Add Project"}
                                        </button>

                                        {editingProjectId && (
                                            <button
                                                type="button"
                                                className="action-button action-secondary"
                                                onClick={resetProjectForm}
                                            >
                                                <X size={16} /> Cancel
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </section>

                            <section className="panel">
                                <div className="table-section-heading">
                                    <div>
                                        <h3>All Projects</h3>
                                        <p>View and manage company projects.</p>
                                    </div>
                                    <span className="record-count">{projects.length} total</span>
                                </div>

                                <div className="table-toolbar">
                                    <div className="search-box">
                                        <Search size={18} />
                                        <input
                                            placeholder="Search projects..."
                                            value={projectSearch}
                                            onChange={(e) => setProjectSearch(e.target.value)}
                                        />
                                        {projectSearch && (
                                            <button onClick={() => setProjectSearch("")}>
                                                <X size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <div className="table-wrap">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                {["ID", "Project", "Technology", "Status", "Start Date", "End Date", "Actions"].map((heading) => (
                                                    <th key={heading}>{heading}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredProjects.map((project) => (
                                                <tr key={getId(project)}>
                                                    <td>{getId(project)}</td>
                                                    <td>
                                                        <strong>{project.project_name}</strong>
                                                        <div className="table-subtext">
                                                            {project.description}
                                                        </div>
                                                    </td>
                                                    <td>{project.technology || "-"}</td>
                                                    <td>
                                                        <span className={`status-badge ${getStatusClass(project.project_status)}`}>
                                                            {project.project_status || "Planning"}
                                                        </span>
                                                    </td>
                                                    <td>{formatDate(project.start_date)}</td>
                                                    <td>{formatDate(project.end_date)}</td>
                                                    <td>
                                                        <div className="row-actions">
                                                            <button
                                                                className="icon-action edit-action"
                                                                onClick={() => editProject(project)}
                                                                title="Edit project"
                                                            >
                                                                <Pencil size={16} />
                                                            </button>
                                                            <button
                                                                className="icon-action delete-action"
                                                                onClick={() => deleteProject(project)}
                                                                title="Delete project"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {filteredProjects.length === 0 && (
                                        <EmptyState message="No projects found. Add your first project using the form above." />
                                    )}
                                </div>
                            </section>
                        </>
                    )}

                    {["gallery", "press", "jobs", "partners", "company"].includes(activeSection) && (
                        <ContentManagement
                            key={activeSection}
                            section={activeSection}
                            token={token}
                            onMessage={(message, type) => {
                                if (type === "success") { setSuccess(message); setError(""); }
                                else { setError(message); setSuccess(""); }
                            }}
                        />
                    )}

                    <footer className="dashboard-footer">
                        <span>© {new Date().getFullYear()} CITS Corporate Website.</span>
                        <span>Admin Panel</span>
                    </footer>
                </main>
            </div>
        </div>
    );
}

const dashboardStyles = `
* {
    box-sizing: border-box;
}
.admin-layout {
    min-height: 100vh;
    display: flex;
    background: #f4f7fc;
    color: #1e293b;
    font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.admin-sidebar {
    width: 255px;
    min-width: 255px;
    height: 100vh;
    min-height: 100vh;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    background: #102b54;
    color: #fff;
    padding: 25px 17px 18px;
    box-sizing: border-box;
    overflow: visible;
    z-index: 50;
}

.sidebar-nav {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
}

.nav-item {
    flex-shrink: 0;
    min-height: 44px;
}

.brand-area,
.sidebar-divider,
.admin-sidebar > .nav-label,
.sidebar-bottom {
    flex-shrink: 0;
}

.sidebar-nav {
    display: flex;
    flex-direction: column;
    gap: 7px;

    flex: 1;
    min-height: 0;

    overflow-y: auto;
    overflow-x: hidden;

    padding: 10px 5px 15px 0;

    scrollbar-width: thin;
    scrollbar-color: #49678e transparent;
}

.sidebar-nav::-webkit-scrollbar {
    width: 5px;
}

.sidebar-nav::-webkit-scrollbar-thumb {
    background: #49678e;
    border-radius: 10px;
}

.sidebar-nav::-webkit-scrollbar-track {
    background: transparent;
}

.nav-item {
    flex-shrink: 0;
    width: 100%;
}

.sidebar-bottom {
    flex-shrink: 0;
    margin-top: 10px;
    border-top: 1px solid rgba(255,255,255,.12);
    padding-top: 12px;
}

.admin-sidebar {
    width: 255px;
    min-width: 255px;
    height: 100vh;
    min-height: 100vh;
    position: sticky;
    top: 0;

    display: flex;
    flex-direction: column;

    background: #102b54;
    color: #fff;

    padding: 25px 17px 18px;
    box-sizing: border-box;
    overflow: hidden;

    z-index: 50;
}
.brand-area {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 7px 22px;
}

.brand-logo {
    width: 43px;
    height: 43px;
    display: grid;
    place-items: center;
    border-radius: 12px;
    background: linear-gradient(135deg, #60a5fa, #2563eb);
    color: #fff;
    font-size: 25px;
    font-weight: 800;
    box-shadow: 0 5px 15px rgba(37, 99, 235, .3);
}

.brand-text h2 {
    margin: 0;
    font-size: 21px;
    letter-spacing: 1.5px;
    color: #fff;
}

.brand-text span {
    display: block;
    margin-top: 3px;
    color: #a9bedc;
    font-size: 9px;
    letter-spacing: 1.6px;
    font-weight: 700;
}

.sidebar-divider {
    height: 1px;
    background: rgba(255,255,255,.12);
    margin: 0 5px 27px;
}

.nav-label {
    padding: 0 11px;
    margin: 0 0 12px;
    font-size: 10px;
    letter-spacing: 1.4px;
    color: #8fa9cb;
    font-weight: 700;
}

.sidebar-nav {
    display: flex;
    flex-direction: column;
    gap: 7px;

    flex: 1 1 auto;
    min-height: 0;

    overflow-y: auto;
    overflow-x: hidden;

    padding: 10px 4px 15px 0;

    scrollbar-width: thin;
    scrollbar-color: #49678e transparent;
}

.sidebar-nav::-webkit-scrollbar {
    width: 5px;
}

.sidebar-nav::-webkit-scrollbar-thumb {
    background: #49678e;
    border-radius: 10px;
}

.sidebar-nav::-webkit-scrollbar-track {
    background: transparent;
}

.nav-item {
    flex-shrink: 0;
}

.sidebar-nav::-webkit-scrollbar {
    width: 5px;
}

.sidebar-nav::-webkit-scrollbar-thumb {
    background: #49678e;
    border-radius: 10px;
}

.sidebar-nav::-webkit-scrollbar-track {
    background: transparent;
}

.nav-item {
    flex-shrink: 0;
}
.nav-item {
    width: 100%;
    border: 0;
    border-radius: 9px;
    padding: 13px 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    color: #c6d5e9;
    background: transparent;
    cursor: pointer;
    text-align: left;
    font-size: 13px;
    font-weight: 600;
    transition: .2s ease;
}

.nav-item:hover {
    background: rgba(255,255,255,.09);
    color: #fff;
}

.nav-item.active {
    background: #2563eb;
    color: #fff;
    box-shadow: 0 5px 14px rgba(0,0,0,.12);
}

.nav-count {
    margin-left: auto;
    min-width: 23px;
    text-align: center;
    padding: 3px 6px;
    border-radius: 20px;
    background: rgba(255,255,255,.12);
    color: inherit;
    font-size: 10px;
}

.nav-arrow {
    margin-left: auto;
}

.sidebar-bottom {
    flex-shrink: 0;
    margin-top: 10px;
    border-top: 1px solid rgba(255,255,255,.12);
    padding-top: 12px;
}

.admin-profile {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 5px 4px 16px;
    min-width: 0;
}

.profile-avatar {
    width: 37px;
    height: 37px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    background: #dbeafe;
    color: #1d4ed8;
    border-radius: 50%;
    font-weight: 800;
}

.profile-info {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.profile-info strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: #fff;
    font-size: 12px;
}

.profile-info span {
    color: #a9bedc;
    font-size: 11px;
}

.sidebar-logout {
    display: flex;
    align-items: center;
    gap: 11px;
    width: 100%;
    padding: 11px 10px;
    color: #d8e5f5;
    background: rgba(255,255,255,.07);
    border: 0;
    border-radius: 8px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
}

.sidebar-logout:hover {
    background: rgba(255,255,255,.14);
}

.admin-main {
    min-width: 0;
    flex: 1;
}

.top-header {
    min-height: 88px;
    background: #fff;
    border-bottom: 1px solid #e7edf5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 15px 32px;
}

.header-left {
    display: flex;
    align-items: center;
    gap: 13px;
}

.breadcrumb {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #94a3b8;
    font-size: 11px;
    margin-bottom: 4px;
}

.breadcrumb strong {
    color: #64748b;
    font-weight: 600;
}

.header-left h1 {
    margin: 0;
    color: #172b4d;
    font-size: 21px;
    font-weight: 750;
}

.header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
}

.welcome-text {
    display: flex;
    flex-direction: column;
    gap: 3px;
    margin-right: 12px;
    font-size: 11px;
    color: #94a3b8;
}

.welcome-text strong {
    font-size: 13px;
    color: #334155;
}

.header-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border-radius: 7px;
    padding: 10px 14px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 650;
    transition: .2s;
}

.header-button:disabled {
    opacity: .6;
    cursor: not-allowed;
}

.refresh-button {
    color: #2457a7;
    background: #eff6ff;
    border: 1px solid #dbeafe;
}

.refresh-button:hover {
    background: #dbeafe;
}

.logout-button {
    color: #dc2626;
    background: #fff;
    border: 1px solid #fecaca;
}

.logout-button:hover {
    background: #fef2f2;
}

.dashboard-content {
    max-width: 1600px;
    margin: 0 auto;
    padding: 29px 32px 15px;
}

.page-intro {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    margin-bottom: 23px;
}

.page-intro h2 {
    margin: 0 0 6px;
    color: #172b4d;
    font-size: 19px;
    font-weight: 750;
}

.page-intro p {
    margin: 0;
    color: #8492a6;
    font-size: 12px;
}

.date-display {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #64748b;
    background: #fff;
    border: 1px solid #e7edf5;
    border-radius: 7px;
    padding: 9px 12px;
    font-size: 11px;
    white-space: nowrap;
}

.alert {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 13px 15px;
    border-radius: 8px;
    margin-bottom: 17px;
    font-size: 13px;
}

.alert span {
    flex: 1;
}

.alert button {
    display: grid;
    place-items: center;
    border: 0;
    background: transparent;
    cursor: pointer;
}

.alert-error {
    background: #fff1f2;
    color: #be123c;
    border: 1px solid #fecdd3;
}

.alert-success {
    background: #f0fdf4;
    color: #15803d;
    border: 1px solid #bbf7d0;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 17px;
    margin-bottom: 22px;
}

.stat-card {
    min-width: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 21px 19px;
    background: #fff;
    border: 1px solid #e8edf5;
    border-radius: 11px;
    box-shadow: 0 3px 12px rgba(15, 35, 65, .035);
    transition: transform .2s, box-shadow .2s;
}

.stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 7px 18px rgba(15, 35, 65, .07);
}

.stat-content {
    min-width: 0;
}

.stat-title {
    display: block;
    color: #74839a;
    font-size: 12px;
    font-weight: 600;
}

.stat-card h2 {
    margin: 10px 0 5px;
    color: #172b4d;
    font-size: 29px;
    line-height: 1;
    font-weight: 750;
}

.stat-subtitle {
    color: #a0aaba;
    font-size: 10px;
}

.stat-icon {
    width: 49px;
    height: 49px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: 11px;
}

.overview-grid {
    display: grid;
    grid-template-columns: 1.1fr .9fr;
    gap: 18px;
}

.panel {
    background: #fff;
    border: 1px solid #e7edf5;
    border-radius: 11px;
    padding: 23px;
    margin-bottom: 19px;
    box-shadow: 0 3px 12px rgba(15, 35, 65, .035);
}

.panel-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 17px;
}

.panel-heading h3,
.table-section-heading h3 {
    margin: 0 0 5px;
    color: #203653;
    font-size: 15px;
}

.panel-heading p,
.table-section-heading p {
    margin: 0;
    color: #94a3b8;
    font-size: 11px;
}

.panel-heading-icon {
    width: 37px;
    height: 37px;
    display: grid;
    place-items: center;
    border-radius: 9px;
    color: #2563eb;
    background: #eff6ff;
}

.summary-list {
    display: flex;
    flex-direction: column;
}

.summary-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 2px;
    border-bottom: 1px solid #f0f3f7;
    font-size: 12px;
}

.summary-row:last-child {
    border-bottom: 0;
}

.summary-label {
    display: flex;
    align-items: center;
    gap: 10px;
    color: #64748b;
}

.summary-row strong {
    color: #243b5a;
    font-size: 14px;
}

.summary-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
}

.blue-dot { background: #2563eb; }
.cyan-dot { background: #0891b2; }
.purple-dot { background: #7c3aed; }
.green-dot { background: #059669; }

.quick-links {
    display: flex;
    flex-direction: column;
    gap: 7px;
}

.quick-link {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 10px;
    border: 1px solid transparent;
    background: #f8faff;
    border-radius: 8px;
    text-align: left;
    cursor: pointer;
    color: #94a3b8;
    transition: .2s;
}

.quick-link:hover {
    border-color: #dbeafe;
    background: #eff6ff;
}

.quick-link-icon {
    width: 34px;
    height: 34px;
    display: grid;
    place-items: center;
    border-radius: 8px;
    color: #2563eb;
    background: #eaf2ff;
}

.quick-link-text {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.quick-link-text strong {
    color: #334155;
    font-size: 12px;
}

.quick-link-text small {
    color: #94a3b8;
    font-size: 10px;
}

.section-heading {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 21px;
}

.section-heading-icon {
    width: 43px;
    height: 43px;
    display: grid;
    place-items: center;
    color: #2563eb;
    background: #eff6ff;
    border-radius: 10px;
}

.section-heading h2 {
    margin: 0 0 5px;
    color: #203653;
    font-size: 17px;
}

.section-heading p {
    margin: 0;
    color: #94a3b8;
    font-size: 11px;
}

.table-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
}

.search-box {
    width: min(100%, 420px);
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 0 12px;
    background: #fff;
    border: 1px solid #dfe6ef;
    border-radius: 7px;
    color: #94a3b8;
}

.search-box:focus-within {
    border-color: #7da8ef;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, .08);
}

.search-box input {
    width: 100%;
    min-width: 0;
    height: 39px;
    border: 0;
    outline: 0;
    background: transparent;
    color: #334155;
    font-size: 12px;
}

.search-box input::placeholder {
    color: #a0acbb;
}

.search-box button {
    display: grid;
    place-items: center;
    padding: 3px;
    border: 0;
    background: transparent;
    color: #64748b;
    cursor: pointer;
}

.record-count {
    display: inline-flex;
    align-items: center;
    white-space: nowrap;
    padding: 7px 10px;
    border-radius: 6px;
    color: #315b9e;
    background: #eff6ff;
    font-size: 11px;
    font-weight: 650;
}

.table-wrap {
    width: 100%;
    overflow-x: auto;
    border: 1px solid #edf1f6;
    border-radius: 8px;
}

.data-table {
    width: 100%;
    min-width: 760px;
    border-collapse: collapse;
    text-align: left;
}

.data-table th {
    padding: 13px 14px;
    background: #f7f9fc;
    color: #64748b;
    border-bottom: 1px solid #e9eef5;
    font-size: 10px;
    font-weight: 750;
    text-transform: uppercase;
    letter-spacing: .45px;
    white-space: nowrap;
}

.data-table td {
    padding: 13px 14px;
    border-bottom: 1px solid #edf1f6;
    color: #526176;
    font-size: 12px;
    vertical-align: middle;
}

.data-table tbody tr:last-child td {
    border-bottom: 0;
}

.data-table tbody tr:hover {
    background: #fafcff;
}

.data-table td strong {
    color: #263b58;
    font-weight: 650;
}

.message-cell {
    min-width: 180px;
    max-width: 280px;
    line-height: 1.5;
}

.description-cell {
    min-width: 190px;
    max-width: 320px;
    line-height: 1.5;
}

.table-subtext {
    max-width: 250px;
    margin-top: 5px;
    color: #94a3b8;
    font-size: 10px;
    line-height: 1.5;
}

.status-select {
    max-width: 150px;
    padding: 7px 24px 7px 9px;
    border: 1px solid transparent;
    border-radius: 20px;
    outline: 0;
    font-size: 10px;
    font-weight: 700;
    cursor: pointer;
}

.status-success {
    color: #15803d;
    background: #dcfce7;
}

.status-danger {
    color: #b91c1c;
    background: #fee2e2;
}

.status-info {
    color: #1d4ed8;
    background: #dbeafe;
}

.status-warning {
    color: #a16207;
    background: #fef3c7;
}

.status-badge {
    display: inline-flex;
    align-items: center;
    padding: 6px 10px;
    border-radius: 20px;
    font-size: 10px;
    font-weight: 700;
    white-space: nowrap;
}

.action-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    padding: 9px 13px;
    border: 0;
    border-radius: 7px;
    cursor: pointer;
    font-size: 11px;
    font-weight: 650;
    transition: .2s;
}

.action-button:disabled {
    opacity: .6;
    cursor: not-allowed;
}

.action-primary {
    color: #fff;
    background: #2563eb;
}

.action-primary:hover:not(:disabled) {
    background: #1d4ed8;
}

.action-secondary {
    color: #475569;
    background: #eef2f7;
}

.action-secondary:hover {
    background: #e2e8f0;
}

.row-actions {
    display: flex;
    align-items: center;
    gap: 7px;
}

.icon-action {
    width: 33px;
    height: 33px;
    display: grid;
    place-items: center;
    border: 1px solid transparent;
    border-radius: 7px;
    cursor: pointer;
    transition: .2s;
}

.edit-action {
    color: #2563eb;
    background: #eff6ff;
}

.edit-action:hover {
    background: #dbeafe;
}

.delete-action {
    color: #dc2626;
    background: #fef2f2;
}

.delete-action:hover {
    background: #fee2e2;
}

.table-section-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 17px;
}

.form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 17px;
}

.form-field {
    display: flex;
    flex-direction: column;
    gap: 7px;
    min-width: 0;
}

.form-field.full-width {
    grid-column: 1 / -1;
}

.form-field label {
    color: #475569;
    font-size: 11px;
    font-weight: 700;
}

.form-field input,
.form-field textarea,
.form-field select {
    width: 100%;
    padding: 11px 12px;
    color: #334155;
    background: #fff;
    border: 1px solid #dfe6ef;
    border-radius: 7px;
    outline: none;
    font-family: inherit;
    font-size: 12px;
    transition: .2s;
}

.form-field input:focus,
.form-field textarea:focus,
.form-field select:focus {
    border-color: #7da8ef;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, .08);
}

.form-field textarea {
    resize: vertical;
    min-height: 95px;
}

.checkbox-label {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    margin-top: 17px;
    color: #475569;
    font-size: 12px;
    cursor: pointer;
}

.checkbox-label input {
    width: 16px;
    height: 16px;
    accent-color: #2563eb;
}

.form-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 9px;
    margin-top: 19px;
}

.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 9px;
    min-height: 155px;
    padding: 25px 15px;
    color: #a0aec0;
    text-align: center;
}

.empty-state p {
    margin: 0;
    font-size: 12px;
}

.dashboard-footer {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding: 22px 3px 12px;
    color: #94a3b8;
    font-size: 10px;
}

.dashboard-loading {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #f4f7fc;
    color: #64748b;
    font-family: Inter, sans-serif;
}

.dashboard-loading h3 {
    margin: 17px 0 5px;
    color: #203653;
}

.dashboard-loading p {
    margin: 0;
    font-size: 12px;
}

.loading-spinner {
    color: #2563eb;
    animation: spin 1.2s linear infinite;
}

.spinning {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

.mobile-menu,
.mobile-close,
.sidebar-overlay {
    display: none;
}

@media (max-width: 1100px) {
    .stats-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .top-header {
        padding-left: 22px;
        padding-right: 22px;
    }

    .dashboard-content {
        padding-left: 22px;
        padding-right: 22px;
    }
}

@media (max-width: 760px) {
    .admin-sidebar {
        position: fixed;
        left: 0;
        top: 0;
        height: 100vh;
        transform: translateX(-100%);
        transition: transform .25s ease;
    }

    .admin-sidebar.sidebar-open {
        transform: translateX(0);
    }

    .sidebar-overlay {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, .45);
        z-index: 40;
    }

    .mobile-menu {
        display: grid;
        place-items: center;
        width: 37px;
        height: 37px;
        border: 1px solid #e2e8f0;
        border-radius: 7px;
        background: #fff;
        color: #334155;
        cursor: pointer;
    }

    .mobile-close {
        display: grid;
        place-items: center;
        margin-left: auto;
        border: 0;
        background: transparent;
        color: #fff;
        cursor: pointer;
    }

    .top-header {
        padding: 13px 16px;
    }

    .header-left h1 {
        font-size: 17px;
    }

    .welcome-text {
        display: none;
    }

    .header-button {
        padding: 9px 10px;
    }

    .header-button span {
        display: none;
    }

    .dashboard-content {
        padding: 22px 15px 12px;
    }

    .page-intro {
        align-items: flex-start;
        flex-direction: column;
    }

    .overview-grid {
        grid-template-columns: 1fr;
    }

    .panel {
        padding: 17px;
    }
}

/* Additional content management modules */
.content-management { display: grid; gap: 22px; }
.cm-form { margin-top: 22px; }
.cm-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 17px; }
.cm-field { display: flex; flex-direction: column; gap: 8px; color: #334155; font-size: 13px; font-weight: 700; }
.cm-field input, .cm-field textarea, .cm-field select { width: 100%; border: 1px solid #dbe3ef; border-radius: 9px; background: #fff; padding: 12px 13px; color: #1e293b; font: inherit; font-weight: 400; outline: none; }
.cm-field input:focus, .cm-field textarea:focus, .cm-field select:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,.12); }
.cm-field textarea { resize: vertical; min-height: 105px; }
.cm-wide { grid-column: 1 / -1; }
.cm-actions { display: flex; gap: 10px; margin-top: 18px; flex-wrap: wrap; }
.cm-error { padding: 12px 14px; border-radius: 9px; color: #b91c1c; background: #fef2f2; margin-top: 18px; font-size: 13px; }
.cm-empty { padding: 28px 12px; text-align: center; color: #64748b; }
.cm-record-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px; }
.cm-record { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; border: 1px solid #e5eaf2; border-radius: 12px; padding: 15px; background: #fff; min-width: 0; }
.cm-record-main { min-width: 0; }
.cm-record-title { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; color: #1e293b; }
.cm-record-title small { color: #94a3b8; font-size: 11px; }
.cm-record p { color: #64748b; font-size: 12px; line-height: 1.55; margin: 8px 0; overflow-wrap: anywhere; }
.cm-record-meta { color: #2563eb; font-size: 11px; font-weight: 700; }
@media (max-width: 760px) { .cm-form-grid, .cm-record-grid { grid-template-columns: 1fr; } .cm-wide { grid-column: auto; } }

@media (max-width: 480px) {
    .stats-grid {
        grid-template-columns: 1fr;
    }

    .stat-card {
        padding: 17px;
    }

    .form-grid {
        grid-template-columns: 1fr;
    }

    .form-field.full-width {
        grid-column: auto;
    }

    .table-toolbar {
        align-items: stretch;
        flex-direction: column;
    }

    .search-box {
        width: 100%;
    }

    .dashboard-footer {
        flex-direction: column;
        text-align: center; 
    }
}
`;

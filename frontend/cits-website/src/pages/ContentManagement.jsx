
import { useEffect, useMemo, useState } from "react";
import {
    Search,
    Pencil,
    Trash2,
    Save,
    X,
    RefreshCw,
    Image as ImageIcon,
    Upload,
    Video,
    FileImage
} from "lucide-react";

import { adminAPI } from "../services/api";

const CONFIG = {
    gallery: {
        title: "Gallery Management",
        description: "Manage images and videos displayed in the public gallery.",
        icon: ImageIcon,
        id: "gallery_id",
        responseKey: "gallery",
        get: "getGallery",
        add: "addGallery",
        update: "updateGallery",
        remove: "deleteGallery",
        fields: [
            { name: "title", label: "Title", required: true },
            { name: "description", label: "Description", type: "textarea" }
        ]
    },

    press: {
        title: "Press Releases",
        description: "Create and publish company announcements and news.",
        icon: ImageIcon,
        id: "press_id",
        responseKey: "press_releases",
        get: "getPressReleases",
        add: "addPressRelease",
        update: "updatePressRelease",
        remove: "deletePressRelease",
        fields: [
            { name: "title", label: "Title", required: true },
            { name: "content", label: "Content", type: "textarea", required: true },
            { name: "publish_date", label: "Publish Date", type: "date" },
            { name: "image_url", label: "Image URL", type: "url" },
            {
                name: "status",
                label: "Status",
                type: "select",
                options: ["Draft", "Published"],
                default: "Draft"
            }
        ]
    },

    jobs: {
        title: "Job Openings",
        description: "Manage vacancies shown in the Careers section.",
        icon: ImageIcon,
        id: "job_id",
        responseKey: "jobs",
        get: "getJobs",
        add: "addJob",
        update: "updateJob",
        remove: "deleteJob",
        fields: [
            { name: "job_title", label: "Job Title", required: true },
            { name: "department", label: "Department" },
            { name: "job_type", label: "Job Type" },
            { name: "location", label: "Location" },
            {
                name: "vacancies",
                label: "Vacancies",
                type: "number",
                default: 1,
                required: true
            },
            {
                name: "status",
                label: "Status",
                type: "select",
                options: ["Open", "Closed"],
                default: "Open"
            },
            { name: "description", label: "Description", type: "textarea" },
            { name: "requirements", label: "Requirements", type: "textarea" }
        ]
    },

    partners: {
        title: "Clients & Partners",
        description: "Manage client and partner organizations displayed publicly.",
        icon: ImageIcon,
        id: "partner_id",
        responseKey: "partners",
        get: "getPartners",
        add: "addPartner",
        update: "updatePartner",
        remove: "deletePartner",
        fields: [
            { name: "organization_name", label: "Organization Name", required: true },
            {
                name: "organization_type",
                label: "Type",
                type: "select",
                options: ["Client", "Partner"],
                default: "Client"
            },
            { name: "description", label: "Description", type: "textarea" },
            { name: "logo_url", label: "Logo URL", type: "url" },
            { name: "website_url", label: "Website URL", type: "url" },
            {
                name: "is_active",
                label: "Visibility",
                type: "select",
                options: [
                    { value: "1", label: "Active / Public" },
                    { value: "0", label: "Inactive / Hidden" }
                ],
                default: "1"
            }
        ]
    },

    company: {
        title: "Company Content",
        description: "Manage additional About and company information sections.",
        icon: ImageIcon,
        id: "content_id",
        responseKey: "content",
        get: "getCompanyContent",
        add: "addCompanyContent",
        update: "updateCompanyContent",
        remove: "deleteCompanyContent",
        fields: [
            { name: "section_name", label: "Section Name", required: true },
            { name: "title", label: "Title" },
            { name: "description", label: "Description", type: "textarea" },
            { name: "image_url", label: "Image URL", type: "url" }
        ]
    }
};

const makeEmpty = (fields) =>
    Object.fromEntries(
        fields.map((field) => [
            field.name,
            field.default ?? ""
        ])
    );

const getItemId = (item, config) => item?.[config.id];

const BACKEND_URL = "http://localhost:5000";

const getMediaUrl = (url) => {
    if (!url) return "";

    if (url.startsWith("http://") || url.startsWith("https://")) {
        return url;
    }

    return `${BACKEND_URL}${url.startsWith("/") ? "" : "/"}${url}`;
};

export default function ContentManagement({ section, token, onMessage }) {
    const config = CONFIG[section] || CONFIG.gallery;

    const [items, setItems] = useState([]);
   const [form, setForm] = useState(() => ({
    ...makeEmpty(config.fields),
    publish_date: new Date().toLocaleDateString("en-CA")}));
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [localError, setLocalError] = useState("");

    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");

    const isGallery = section === "gallery";

    // Load records
    const loadItems = async () => {
        setLoading(true);
        setLocalError("");

        try {
            const response = await adminAPI[config.get](token);

            const list = response?.data?.[config.responseKey];

            setItems(Array.isArray(list) ? list : []);
        } catch (error) {
            setLocalError(
                error.response?.data?.message ||
                `Unable to load ${config.title.toLowerCase()}.`
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        Promise.resolve().then(loadItems);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [section, token]);

    // Search records
    const filteredItems = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return items;

        return items.filter((item) =>
            Object.values(item).some((value) =>
                String(value ?? "").toLowerCase().includes(term)
            )
        );
    }, [items, search]);

    // Reset form
    const resetForm = () => {
        setForm(makeEmpty(config.fields));
        setEditingId(null);
        setSelectedFile(null);
        setPreviewUrl("");
        setLocalError("");
    };

    // File selection
    const handleFileChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const isImage = file.type.startsWith("image/");
        const isVideo = file.type.startsWith("video/");

        if (!isImage && !isVideo) {
            setLocalError("Please select a valid image or video file.");
            event.target.value = "";
            return;
        }

        if (file.size > 50 * 1024 * 1024) {
            setLocalError("File size must be below 50 MB.");
            event.target.value = "";
            return;
        }

        setLocalError("");
        setSelectedFile(file);

        const newPreview = URL.createObjectURL(file);

        setPreviewUrl((oldUrl) => {
            if (oldUrl.startsWith("blob:")) {
                URL.revokeObjectURL(oldUrl);
            }

            return newPreview;
        });
    };

    // Edit record
    const editItem = (item) => {
        const next = makeEmpty(config.fields);

        config.fields.forEach((field) => {
            const value = item[field.name];

            next[field.name] =
                value === null || value === undefined
                    ? (field.default ?? "")
                    : String(value);
        });

        if (isGallery) {
            next.media_url = item.media_url || "";
            next.media_type = item.media_type || "image";

            setPreviewUrl(
                item.media_url ? getMediaUrl(item.media_url) : ""
            );
            setSelectedFile(null);
        }

        setForm(next);
        setEditingId(getItemId(item, config));

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    // Submit form
    const submit = async (event) => {
        event.preventDefault();

        setSaving(true);
        setLocalError("");

        try {
            const payload = { ...form };

            config.fields.forEach((field) => {
                if (field.type === "number") {
                    payload[field.name] = Number(
                        payload[field.name] || field.default || 0
                    );
                }

                if (field.name === "is_active") {
                    payload[field.name] = Number(payload[field.name]);
                }
            });

            // Upload gallery file first
            if (isGallery && selectedFile) {
                setUploading(true);

                const formData = new FormData();
                formData.append("media", selectedFile);

                const uploadResponse = await adminAPI.uploadGalleryMedia(
                    formData,
                    token
                );

                payload.media_url = uploadResponse.data.media_url;
                payload.media_type = uploadResponse.data.media_type;

                setUploading(false);
            }

            if (isGallery && !payload.media_url) {
                throw new Error("Please select an image or video.");
            }

            if (editingId) {
                await adminAPI[config.update](
                    editingId,
                    payload,
                    token
                );
            } else {
                await adminAPI[config.add](payload, token);
            }

            onMessage?.(
                editingId
                    ? `${config.title} item updated successfully.`
                    : `${config.title} item added successfully.`,
                "success"
            );

            resetForm();

            await loadItems();

        } catch (error) {
            setUploading(false);

            setLocalError(
                error.response?.data?.message ||
                error.message ||
                `Unable to save ${config.title.toLowerCase()} item.`
            );
        } finally {
            setSaving(false);
            setUploading(false);
        }
    };

    // Delete record
    const deleteItem = async (item) => {
        const id = getItemId(item, config);

        if (
            !window.confirm(
                "Are you sure you want to delete this item? This action cannot be undone."
            )
        ) {
            return;
        }

        try {
            await adminAPI[config.remove](id, token);

            setItems((current) =>
                current.filter(
                    (entry) => getItemId(entry, config) !== id
                )
            );

            onMessage?.(
                `${config.title} item deleted successfully.`,
                "success"
            );

            if (editingId === id) {
                resetForm();
            }

        } catch (error) {
            setLocalError(
                error.response?.data?.message ||
                "Unable to delete this item."
            );
        }
    };

    if (!CONFIG[section]) return null;

    const Icon = config.icon;

    return (
        <div className="content-management">

            {/* FORM PANEL */}
            <section className="panel">

                <div className="section-heading">
                    <div className="section-heading-icon">
                        <Icon size={22} />
                    </div>

                    <div>
                        <h2>{config.title}</h2>
                        <p>{config.description}</p>
                    </div>
                </div>

                {localError && (
                    <div className="cm-error">
                        {localError}
                    </div>
                )}

                <form onSubmit={submit} className="cm-form">

                    <div className="cm-form-grid">

                        {config.fields.map((field) => (
                            <label
                                className={`cm-field ${
                                    field.type === "textarea" ? "cm-wide" : ""
                                }`}
                                key={field.name}
                            >
                                <span>
                                    {field.label}
                                    {field.required ? " *" : ""}
                                </span>

                                {field.type === "textarea" ? (
                                    <textarea
                                        rows={4}
                                        required={field.required}
                                        value={form[field.name]}
                                        onChange={(event) =>
                                            setForm((old) => ({
                                                ...old,
                                                [field.name]: event.target.value
                                            }))
                                        }
                                        placeholder={`Enter ${field.label.toLowerCase()}`}
                                    />

                                ) : field.type === "select" ? (
                                    <select
                                        required={field.required}
                                        value={form[field.name]}
                                        onChange={(event) =>
                                            setForm((old) => ({
                                                ...old,
                                                [field.name]: event.target.value
                                            }))
                                        }
                                    >
                                        {field.options.map((option) => {
                                            const value =
                                                typeof option === "string"
                                                    ? option
                                                    : option.value;

                                            const label =
                                                typeof option === "string"
                                                    ? option
                                                    : option.label;

                                            return (
                                                <option
                                                    key={value}
                                                    value={value}
                                                >
                                                    {label}
                                                </option>
                                            );
                                        })}
                                    </select>

                                ) : (
                                    <input
    type={field.type || "text"}
    min={field.type === "number" ? 1 : undefined}
    required={field.required}
    value={form[field.name] ?? ""}
    onChange={(event) =>
        setForm((old) => ({
            ...old,
            [field.name]: event.target.value
        }))
    }
    placeholder={
        field.type === "date"
            ? undefined
            : `Enter ${field.label.toLowerCase()}`
    }
/>
                                )}
                            </label>
                        ))}

                        {/* GALLERY FILE UPLOAD */}
                        {isGallery && (
                            <div className="cm-field cm-wide">

                                <span>
                                    Upload Image / Video *
                                </span>

                                <label
                                    htmlFor="gallery-media-upload"
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: "12px",
                                        padding: "24px",
                                        border: "2px dashed #9ca3af",
                                        borderRadius: "10px",
                                        cursor: "pointer",
                                        background: "#f8fafc",
                                        color: "#334155"
                                    }}
                                >
                                    <Upload size={22} />

                                    <div>
                                        <strong>
                                            Choose Image or Video
                                        </strong>

                                        <p style={{ margin: "5px 0 0", fontSize: "13px" }}>
                                            JPG, PNG, GIF, WEBP, MP4, WEBM or MOV.
                                            Maximum 50 MB.
                                        </p>
                                    </div>
                                </label>

                                <input
                                    id="gallery-media-upload"
                                    type="file"
                                    accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml,video/mp4,video/webm,video/quicktime"
                                    onChange={handleFileChange}
                                    style={{ display: "none" }}
                                />

                                {selectedFile && (
                                    <p style={{ fontSize: "13px", marginTop: "10px" }}>
                                        Selected: {selectedFile.name}
                                    </p>
                                )}

                                {previewUrl && (
                                    <div style={{ marginTop: "16px" }}>

                                        <strong>
                                            Media Preview
                                        </strong>

                                        <div
                                            style={{
                                                marginTop: "10px",
                                                maxWidth: "450px",
                                                borderRadius: "10px",
                                                overflow: "hidden",
                                                border: "1px solid #e2e8f0"
                                            }}
                                        >
                                            {(selectedFile?.type.startsWith("video/") ||
                                                (!selectedFile && form.media_type === "video")) ? (
                                                <video
                                                    src={previewUrl}
                                                    controls
                                                    style={{
                                                        width: "100%",
                                                        maxHeight: "300px",
                                                        display: "block"
                                                    }}
                                                />
                                            ) : (
                                                <img
                                                    src={previewUrl}
                                                    alt="Gallery preview"
                                                    style={{
                                                        width: "100%",
                                                        maxHeight: "300px",
                                                        objectFit: "contain",
                                                        display: "block"
                                                    }}
                                                />
                                            )}
                                        </div>

                                        {selectedFile && (
                                            <button
                                                type="button"
                                                className="action-button action-secondary"
                                                style={{ marginTop: "10px" }}
                                                onClick={() => {
                                                    setSelectedFile(null);
                                                    setPreviewUrl(
                                                        editingId
                                                            ? getMediaUrl(form.media_url)
                                                            : ""
                                                    );

                                                    const input = document.getElementById(
                                                        "gallery-media-upload"
                                                    );

                                                    if (input) input.value = "";
                                                }}
                                            >
                                                <X size={16} />
                                                Remove Selected File
                                            </button>
                                        )}
                                    </div>
                                )}

                                {!selectedFile && !previewUrl && (
                                    <p style={{ fontSize: "13px", color: "#64748b" }}>
                                        Select an image or video from your computer.
                                    </p>
                                )}

                            </div>
                        )}

                    </div>

                    <div className="cm-actions">

                        <button
                            className="action-button action-primary"
                            type="submit"
                            disabled={saving || uploading}
                        >
                            {isGallery ? (
                                <Upload size={16} />
                            ) : (
                                <Save size={16} />
                            )}

                            {uploading
                                ? "Uploading..."
                                : saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Item"
                                        : isGallery
                                            ? "Upload & Add Item"
                                            : "Add Item"}
                        </button>

                        {editingId && (
                            <button
                                className="action-button action-secondary"
                                type="button"
                                onClick={resetForm}
                            >
                                <X size={16} />
                                Cancel
                            </button>
                        )}

                    </div>

                </form>
            </section>

            {/* RECORDS PANEL */}
            <section className="panel">

                <div className="table-section-heading">

                    <div>
                        <h3>All {config.title}</h3>
                        <p>View, search and manage existing records.</p>
                    </div>

                    <span className="record-count">
                        {items.length} total
                    </span>

                </div>

                <div className="table-toolbar">

                    <div className="search-box">
                        <Search size={18} />

                        <input
                            placeholder={`Search ${config.title.toLowerCase()}...`}
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <button
                        className="header-button"
                        type="button"
                        onClick={loadItems}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                </div>

                {loading ? (
                    <div className="cm-empty">
                        Loading records...
                    </div>

                ) : filteredItems.length === 0 ? (
                    <div className="cm-empty">
                        No records found.
                    </div>

                ) : (

                    <div className="cm-record-grid">

                        {filteredItems.map((item) => {

                            const id = getItemId(item, config);

                            const title =
                                item.title ||
                                item.job_title ||
                                item.organization_name ||
                                item.section_name ||
                                "Untitled";

                            const subtitle =
                                item.description ||
                                item.content ||
                                item.requirements ||
                                item.media_url ||
                                item.logo_url ||
                                "";

                            const status =
                                item.status ||
                                item.project_status ||
                                (
                                    item.is_active !== undefined
                                        ? Number(item.is_active)
                                            ? "Active"
                                            : "Inactive"
                                        : ""
                                );

                            return (
                                <article className="cm-record" key={id}>

                                    <div className="cm-record-main">

                                        {/* GALLERY THUMBNAIL */}
                                        {isGallery && item.media_url && (
                                            <div style={{ marginBottom: "12px" }}>

                                                {item.media_type === "video" ? (
                                                    <div
                                                        style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: "8px",
                                                            color: "#475569"
                                                        }}
                                                    >
                                                        <Video size={20} />
                                                        Video
                                                    </div>
                                                ) : (
                                                    <img
                                                        src={getMediaUrl(item.media_url)}
                                                        alt={title}
                                                        style={{
                                                            width: "150px",
                                                            height: "100px",
                                                            objectFit: "cover",
                                                            borderRadius: "8px"
                                                        }}
                                                    />
                                                )}

                                            </div>
                                        )}

                                        <div className="cm-record-title">

                                            <strong>{title}</strong>

                                            <small>#{id}</small>

                                        </div>

                                        <p>
                                            {String(subtitle).slice(0, 190)}
                                            {String(subtitle).length > 190 ? "…" : ""}
                                        </p>

                                        <div className="cm-record-meta">

                                            {item.organization_type ||
                                                item.department ||
                                                item.media_type ||
                                                ""}

                                            {status ? ` · ${status}` : ""}

                                        </div>

                                    </div>

                                    <div className="row-actions">

                                        <button
                                            className="icon-action edit-action"
                                            type="button"
                                            title="Edit"
                                            onClick={() => editItem(item)}
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            className="icon-action delete-action"
                                            type="button"
                                            title="Delete"
                                            onClick={() => deleteItem(item)}
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                    </div>

                                </article>
                            );
                        })}

                    </div>
                )}

            </section>

        </div>
    );
}

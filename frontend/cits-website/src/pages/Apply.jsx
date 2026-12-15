
import { useEffect, useState } from "react";
import { ArrowRight, Upload, FileText, CheckCircle2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";

import { publicAPI } from "../services/api";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";

const formInputStyle = {
    width: "100%",
    padding: "13px 15px",
    marginTop: "8px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "15px",
    boxSizing: "border-box"
};

export default function Apply() {
    const [searchParams] = useSearchParams();

    const [jobs, setJobs] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [selectedJob, setSelectedJob] = useState("");
    const [coverLetter, setCoverLetter] = useState("");
    const [cvFile, setCvFile] = useState(null);

    const [applicationMessage, setApplicationMessage] = useState("");
    const [applicationError, setApplicationError] = useState("");
    const [submittingApplication, setSubmittingApplication] = useState(false);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoadingJobs(true);

                const response = await publicAPI.getJobs();

                const availableJobs = Array.isArray(response.data?.jobs)
                    ? response.data.jobs
                    : [];

                setJobs(availableJobs);

                const requestedJobId = searchParams.get("jobId");

                if (
                    requestedJobId &&
                    availableJobs.some(
                        (job) => String(job.job_id) === requestedJobId
                    )
                ) {
                    setSelectedJob(requestedJobId);
                }
            } catch (error) {
                console.error("Jobs loading error:", error);
                setApplicationError(
                    "Unable to load job positions. Please try again later."
                );
            } finally {
                setLoadingJobs(false);
            }
        };

        fetchJobs();
    }, [searchParams]);

    const handleCvChange = (event) => {
        const file = event.target.files?.[0];

        setApplicationError("");
        setApplicationMessage("");

        if (!file) {
            setCvFile(null);
            return;
        }

        const isPdf =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf");

        if (!isPdf) {
            setCvFile(null);
            event.target.value = "";
            setApplicationError("Please upload a PDF file only.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setCvFile(null);
            event.target.value = "";
            setApplicationError("CV file size must not exceed 5 MB.");
            return;
        }

        setCvFile(file);
    };

    const handleApplicationSubmit = async (event) => {
        event.preventDefault();

        setApplicationMessage("");
        setApplicationError("");

        if (!cvFile) {
            setApplicationError("Please upload your CV in PDF format.");
            return;
        }

        if (!selectedJob) {
            setApplicationError("Please select a job position.");
            return;
        }

        const formData = new FormData();

        formData.append("job_id", selectedJob);
        formData.append("full_name", fullName.trim());
        formData.append("email", email.trim());
        formData.append("phone", phone.trim());
        formData.append("cover_letter", coverLetter.trim());
        formData.append("cv", cvFile);

        try {
            setSubmittingApplication(true);

            await publicAPI.applyForJob(formData);

            setApplicationMessage(
                "Your application has been submitted successfully!"
            );

            setFullName("");
            setEmail("");
            setPhone("");
            setSelectedJob("");
            setCoverLetter("");
            setCvFile(null);

            const fileInput = document.getElementById("application-cv");
            if (fileInput) fileInput.value = "";
        } catch (error) {
            console.error("Application submission error:", error);

            setApplicationError(
                error.response?.data?.message ||
                "Unable to submit your application. Please try again."
            );
        } finally {
            setSubmittingApplication(false);
        }
    };

    return (
        <>
            <Navbar />

            <main>
                <section className="services-section section-padding" id="apply">
                    <div className="section-container">

                        <div className="section-heading">
                            <span className="section-label">JOIN OUR TEAM</span>
                            <h2>Submit Your Job Application</h2>
                            <p>
                                Interested in working with CITS? Complete the application
                                form and upload your latest CV.
                            </p>
                        </div>

                        <div
                            className="service-card"
                            style={{
                                maxWidth: "760px",
                                margin: "0 auto",
                                padding: "35px",
                                textAlign: "left"
                            }}
                        >
                            {applicationMessage && (
                                <div
                                    role="status"
                                    style={{
                                        padding: "14px",
                                        marginBottom: "20px",
                                        borderRadius: "8px",
                                        background: "#dcfce7",
                                        color: "#166534"
                                    }}
                                >
                                    <CheckCircle2
                                        size={18}
                                        style={{ verticalAlign: "middle" }}
                                    />{" "}
                                    {applicationMessage}
                                </div>
                            )}

                            {applicationError && (
                                <div
                                    role="alert"
                                    style={{
                                        padding: "14px",
                                        marginBottom: "20px",
                                        borderRadius: "8px",
                                        background: "#fee2e2",
                                        color: "#991b1b"
                                    }}
                                >
                                    {applicationError}
                                </div>
                            )}

                            <form onSubmit={handleApplicationSubmit}>
                                <div style={{ marginBottom: "20px" }}>
                                    <label htmlFor="application-name">
                                        Full Name *
                                    </label>
                                    <input
                                        id="application-name"
                                        type="text"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder="Enter your full name"
                                        required
                                        maxLength={150}
                                        style={formInputStyle}
                                    />
                                </div>

                                <div style={{ marginBottom: "20px" }}>
                                    <label htmlFor="application-email">
                                        Email Address *
                                    </label>
                                    <input
                                        id="application-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email address"
                                        required
                                        maxLength={150}
                                        style={formInputStyle}
                                    />
                                </div>

                                <div style={{ marginBottom: "20px" }}>
                                    <label htmlFor="application-phone">
                                        Phone Number
                                    </label>
                                    <input
                                        id="application-phone"
                                        type="tel"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        placeholder="Enter your phone number"
                                        maxLength={20}
                                        style={formInputStyle}
                                    />
                                </div>

                                <div style={{ marginBottom: "20px" }}>
                                    <label htmlFor="application-job">
                                        Select Job Position *
                                    </label>
                                    <select
                                        id="application-job"
                                        value={selectedJob}
                                        onChange={(e) => setSelectedJob(e.target.value)}
                                        required
                                        disabled={loadingJobs}
                                        style={formInputStyle}
                                    >
                                        <option value="">
                                            {loadingJobs
                                                ? "Loading job positions..."
                                                : "Select a job position"}
                                        </option>

                                        {jobs.map((job) => (
                                            <option
                                                key={job.job_id}
                                                value={job.job_id}
                                            >
                                                {job.job_title}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ marginBottom: "20px" }}>
                                    <label htmlFor="application-cover">
                                        Cover Letter
                                    </label>
                                    <textarea
                                        id="application-cover"
                                        value={coverLetter}
                                        onChange={(e) =>
                                            setCoverLetter(e.target.value)
                                        }
                                        placeholder="Tell us why you are interested in this position..."
                                        rows={5}
                                        style={{
                                            ...formInputStyle,
                                            resize: "vertical"
                                        }}
                                    />
                                </div>

                                <div style={{ marginBottom: "25px" }}>
                                    <label htmlFor="application-cv">
                                        Upload CV / Resume (PDF only, maximum 5 MB) *
                                    </label>

                                    <div
                                        style={{
                                            border: "2px dashed #94a3b8",
                                            padding: "22px",
                                            borderRadius: "10px",
                                            marginTop: "10px",
                                            textAlign: "center"
                                        }}
                                    >
                                        <Upload size={28} color="#2563eb" />

                                        <input
                                            id="application-cv"
                                            type="file"
                                            accept=".pdf,application/pdf"
                                            onChange={handleCvChange}
                                            required
                                            style={{
                                                display: "block",
                                                width: "100%",
                                                marginTop: "12px"
                                            }}
                                        />

                                        {cvFile && (
                                            <p style={{ marginTop: "12px" }}>
                                                <FileText
                                                    size={17}
                                                    style={{ verticalAlign: "middle" }}
                                                />{" "}
                                                {cvFile.name}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={
                                        submittingApplication ||
                                        loadingJobs ||
                                        jobs.length === 0
                                    }
                                    className="primary-button"
                                    style={{
                                        border: "none",
                                        cursor: submittingApplication
                                            ? "not-allowed"
                                            : "pointer",
                                        opacity: submittingApplication ? 0.7 : 1,
                                        width: "100%",
                                        justifyContent: "center"
                                    }}
                                >
                                    {submittingApplication
                                        ? "Submitting Application..."
                                        : "Submit Application"}
                                    <ArrowRight size={18} />
                                </button>

                                <p
                                    style={{
                                        fontSize: "13px",
                                        color: "#64748b",
                                        marginTop: "15px",
                                        textAlign: "center"
                                    }}
                                >
                                    Your CV will be securely submitted for recruitment review.
                                </p>
                            </form>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}

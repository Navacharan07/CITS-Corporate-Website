
import { useEffect, useState } from "react";
import { BriefcaseBusiness, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";

export default function Careers() {
    const [jobs, setJobs] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const [jobError, setJobError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoadingJobs(true);
                setJobError("");

                const response = await api.get("/admin/jobs/public");

                setJobs(
                    Array.isArray(response.data?.jobs)
                        ? response.data.jobs
                        : []
                );
            } catch (error) {
                console.error("Jobs loading error:", error);
                setJobError("Unable to load job openings. Please try again later.");
            } finally {
                setLoadingJobs(false);
            }
        };

        fetchJobs();
    }, []);

    const handleApplyClick = (jobId) => {
        navigate(`/apply?jobId=${encodeURIComponent(jobId)}`);
    };

    return (
        <>
            <Navbar />

            <main>
                <section className="services-section section-padding" id="careers">
                    <div className="section-container">

                        <div className="section-heading">
                            <span className="section-label">CAREERS AT CITS</span>
                            <h2>Build Your Future With Us</h2>
                            <p>
                                Explore exciting career opportunities and become
                                part of our growing technology team.
                            </p>
                        </div>

                        {loadingJobs && (
                            <p className="service-message">Loading job openings...</p>
                        )}

                        {!loadingJobs && jobError && (
                            <p className="service-message">{jobError}</p>
                        )}

                        {!loadingJobs && !jobError && jobs.length === 0 && (
                            <p className="service-message">
                                No job openings are currently available.
                            </p>
                        )}

                        {!loadingJobs && !jobError && jobs.length > 0 && (
                            <div className="services-grid">
                                {jobs.map((job) => (
                                    <article
                                        className="service-card"
                                        key={job.job_id}
                                    >
                                        <div className="service-icon">
                                            <BriefcaseBusiness size={30} />
                                        </div>

                                        <h3>{job.job_title}</h3>

                                        <p>
                                            {job.description ||
                                                "Explore this career opportunity at CITS."}
                                        </p>

                                        <p>
                                            <strong>Department:</strong>{" "}
                                            {job.department || "Not specified"}
                                        </p>

                                        <p>
                                            <strong>Job Type:</strong>{" "}
                                            {job.job_type || "Not specified"}
                                        </p>

                                        <p>
                                            <strong>Location:</strong>{" "}
                                            {job.location || "Not specified"}
                                        </p>

                                        <p>
                                            <strong>Vacancies:</strong>{" "}
                                            {job.vacancies ?? "Not specified"}
                                        </p>

                                        {job.requirements && (
                                            <p>
                                                <strong>Requirements:</strong>{" "}
                                                {job.requirements}
                                            </p>
                                        )}

                                        <button
                                            type="button"
                                            className="text-link"
                                            onClick={() => handleApplyClick(job.job_id)}
                                        >
                                            Apply Now <ArrowRight size={17} />
                                        </button>
                                    </article>
                                ))}
                            </div>
                        )}

                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}

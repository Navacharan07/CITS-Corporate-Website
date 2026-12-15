
import { useEffect, useState } from "react";
import { FolderKanban, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import api from "../services/api";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";

export default function Projects() {
    const [projects, setProjects] = useState([]);
    const [loadingProjects, setLoadingProjects] = useState(true);
    const [projectError, setProjectError] = useState("");

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                setLoadingProjects(true);
                setProjectError("");

                const response = await api.get("/admin/projects/public");

                setProjects(
                    Array.isArray(response.data?.projects)
                        ? response.data.projects
                        : []
                );
            } catch (error) {
                console.error("Projects loading error:", error);
                setProjectError("Unable to load projects. Please try again later.");
            } finally {
                setLoadingProjects(false);
            }
        };

        fetchProjects();
    }, []);

    return (
        <>
            <Navbar />

            <main>
                <section className="services-section section-padding" id="projects">
                    <div className="section-container">

                        <div className="section-heading">
                            <span className="section-label">OUR WORK</span>
                            <h2>Projects That Create Real Impact</h2>
                            <p>
                                Explore our projects and the technologies behind them.
                            </p>
                        </div>

                        {loadingProjects && (
                            <p className="service-message">Loading projects...</p>
                        )}

                        {!loadingProjects && projectError && (
                            <p className="service-message">{projectError}</p>
                        )}

                        {!loadingProjects && !projectError && projects.length === 0 && (
                            <p className="service-message">
                                No projects are currently available.
                            </p>
                        )}

                        {!loadingProjects && !projectError && projects.length > 0 && (
                            <div className="services-grid">
                                {projects.map((project) => (
                                    <article
                                        className="service-card"
                                        key={project.project_id}
                                    >
                                        <div className="service-icon">
                                            <FolderKanban size={30} />
                                        </div>

                                        <h3>{project.project_name}</h3>

                                        <p>
                                            {project.description ||
                                                "Contact CITS for more information about this project."}
                                        </p>

                                        {project.technology && (
                                            <p>
                                                <strong>Technology:</strong>{" "}
                                                {project.technology}
                                            </p>
                                        )}

                                        <p>
                                            <strong>Status:</strong>{" "}
                                            {project.project_status || "Not specified"}
                                        </p>

                                        <Link to="/contact">
                                            Enquire Now <ArrowRight size={17} />
                                        </Link>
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

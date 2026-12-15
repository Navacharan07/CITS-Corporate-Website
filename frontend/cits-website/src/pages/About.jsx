
import { useEffect, useState } from "react";
import { Cloud, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";
import { publicAPI } from "../services/api";

export default function About() {
    const [companyContent, setCompanyContent] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCompanyContent = async () => {
            try {
                const response = await publicAPI.getCompanyContent();
                const data = response?.data;

                const items =
                    data?.content ||
                    data?.companyContent ||
                    data?.company_content ||
                    data?.items ||
                    data?.data ||
                    [];

                setCompanyContent(
                    Array.isArray(items) ? items : []
                );
            } catch (error) {
                console.error("Company content loading failed:", error);
                setCompanyContent([]);
            } finally {
                setLoading(false);
            }
        };

        fetchCompanyContent();
    }, []);

    return (
        <>
            <Navbar />

            <main>
                <section className="about-section section-padding" id="about">
                    <div className="section-container about-grid">

                        <div className="about-visual">
                            <div className="about-icon">
                                <Cloud size={80} />
                            </div>

                            <div className="about-label">
                                <strong>CITS</strong>
                                <span>Technology for Tomorrow</span>
                            </div>
                        </div>

                        <div className="about-content">
                            <span className="section-label">
                                ABOUT OUR COMPANY
                            </span>

                            <h2>
                                Transforming Ideas Into
                                <span> Digital Excellence</span>
                            </h2>

                            <p>
                                Cloud Infratech Solutions (CITS) focuses on delivering
                                innovative IT solutions, cloud infrastructure and
                                digital transformation services to businesses.
                            </p>

                            <p>
                                Our goal is to help organizations embrace technology,
                                improve efficiency and build solutions for the future.
                            </p>

                            <Link to="/contact" className="text-link">
                                Learn More About Us <ArrowRight size={18} />
                            </Link>
                        </div>

                    </div>
                </section>

                {/* Dynamic Company Content */}
                {!loading && companyContent.length > 0 && (
                    <section className="section-padding">
                        <div className="section-container">

                            {companyContent.map((item, index) => (
                                <article
                                    key={item.id || item.content_id || index}
                                    className="company-content-item"
                                    style={{ marginBottom: "35px" }}
                                >
                                    {item.section_name && (
                                        <span className="section-label">
                                            {item.section_name}
                                        </span>
                                    )}

                                    {item.title && (
                                        <h2>{item.title}</h2>
                                    )}

                                    {item.description && (
                                        <p>{item.description}</p>
                                    )}

                                    {item.image_url && (
                                        <img
                                            src={item.image_url}
                                            alt={item.title || "CITS"}
                                            style={{
                                                maxWidth: "100%",
                                                height: "auto",
                                                borderRadius: "12px",
                                                marginTop: "15px"
                                            }}
                                        />
                                    )}
                                </article>
                            ))}

                        </div>
                    </section>
                )}
            </main>

            <Footer />
        </>
    );
}

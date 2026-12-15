
import { useEffect, useState } from "react";
import { Newspaper } from "lucide-react";

import api from "../services/api";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";

function formatDate(date) {
    if (!date) return "Date not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
}

export default function PressReleases() {
    const [pressReleases, setPressReleases] = useState([]);
    const [loadingPress, setLoadingPress] = useState(true);
    const [pressError, setPressError] = useState("");

    useEffect(() => {
        const fetchPressReleases = async () => {
            try {
                setLoadingPress(true);
                setPressError("");

                const response = await api.get("/admin/press-releases/public");

                const data =
                    response.data?.pressReleases ??
                    response.data?.press_releases;

                setPressReleases(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Press releases loading error:", error);
                setPressError(
                    "Unable to load press releases. Please try again later."
                );
            } finally {
                setLoadingPress(false);
            }
        };

        fetchPressReleases();
    }, []);

    return (
        <>
            <Navbar />

            <main>
                <section
                    className="services-section section-padding"
                    id="press-releases"
                >
                    <div className="section-container">

                        <div className="section-heading">
                            <span className="section-label">LATEST UPDATES</span>
                            <h2>Press Releases & Company News</h2>
                            <p>
                                Stay updated with the latest announcements,
                                developments and news from CITS.
                            </p>
                        </div>

                        {loadingPress && (
                            <p className="service-message">
                                Loading press releases...
                            </p>
                        )}

                        {!loadingPress && pressError && (
                            <p className="service-message">{pressError}</p>
                        )}

                        {!loadingPress && !pressError &&
                            pressReleases.length === 0 && (
                                <p className="service-message">
                                    No press releases are currently available.
                                </p>
                            )}

                        {!loadingPress && !pressError &&
                            pressReleases.length > 0 && (
                                <div className="services-grid">
                                    {pressReleases.map((item) => (
                                        <article
                                            className="service-card"
                                            key={item.press_id}
                                        >
                                            <div className="service-icon">
                                                <Newspaper size={30} />
                                            </div>

                                            {item.image_url && (
                                                <img
                                                    src={item.image_url}
                                                    alt={item.title}
                                                    loading="lazy"
                                                    style={{
                                                        width: "100%",
                                                        height: "220px",
                                                        objectFit: "cover",
                                                        borderRadius: "10px",
                                                        marginBottom: "15px"
                                                    }}
                                                    onError={(event) => {
                                                        event.currentTarget.style.display =
                                                            "none";
                                                    }}
                                                />
                                            )}

                                            <p
                                                style={{
                                                    color: "#2563eb",
                                                    fontWeight: "600"
                                                }}
                                            >
                                                {formatDate(item.publish_date)}
                                            </p>

                                            <h3>{item.title}</h3>

                                            <p>
                                                {item.content ||
                                                    "Read the latest updates from CITS."}
                                            </p>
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

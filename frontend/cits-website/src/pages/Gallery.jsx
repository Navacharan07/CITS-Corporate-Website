
import { useEffect, useState } from "react";
import { PlayCircle, Image as ImageIcon } from "lucide-react";

import api from "../services/api";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";

export default function Gallery() {
    const [gallery, setGallery] = useState([]);
    const [loadingGallery, setLoadingGallery] = useState(true);
    const [galleryError, setGalleryError] = useState("");

    useEffect(() => {
        const fetchGallery = async () => {
            try {
                setLoadingGallery(true);
                setGalleryError("");

                const response = await api.get("/admin/gallery/public");

                setGallery(
                    Array.isArray(response.data?.gallery)
                        ? response.data.gallery
                        : []
                );
            } catch (error) {
                console.error("Gallery loading error:", error);
                setGalleryError("Unable to load gallery. Please try again later.");
            } finally {
                setLoadingGallery(false);
            }
        };

        fetchGallery();
    }, []);

    return (
        <>
            <Navbar />

            <main>
                <section className="services-section section-padding" id="gallery">
                    <div className="section-container">

                        <div className="section-heading">
                            <span className="section-label">OUR GALLERY</span>
                            <h2>Explore Our Gallery</h2>
                            <p>
                                Discover our corporate activities, infrastructure
                                and technology highlights.
                            </p>
                        </div>

                        {loadingGallery && (
                            <p className="service-message">Loading gallery...</p>
                        )}

                        {!loadingGallery && galleryError && (
                            <p className="service-message">{galleryError}</p>
                        )}

                        {!loadingGallery && !galleryError && gallery.length === 0 && (
                            <p className="service-message">
                                No gallery items are currently available.
                            </p>
                        )}

                        {!loadingGallery && !galleryError && gallery.length > 0 && (
                            <div className="services-grid">
                                {gallery.map((item) => (
                                    <article
                                        className="service-card"
                                        key={item.gallery_id}
                                    >
                                        <div className="service-icon">
                                            {item.media_type === "video"
                                                ? <PlayCircle size={30} />
                                                : <ImageIcon size={30} />}
                                        </div>

                                        {item.media_type === "video" ? (
                                            <video
                                                controls
                                                preload="metadata"
                                                style={{
                                                    width: "100%",
                                                    maxHeight: "240px",
                                                    borderRadius: "10px",
                                                    objectFit: "cover"
                                                }}
                                            >
                                                <source src={item.media_url} />
                                                Your browser does not support video playback.
                                            </video>
                                        ) : (
                                            <img
                                                src={item.media_url}
                                                alt={item.title}
                                                loading="lazy"
                                                style={{
                                                    width: "100%",
                                                    height: "220px",
                                                    objectFit: "cover",
                                                    borderRadius: "10px"
                                                }}
                                                onError={(event) => {
                                                    event.currentTarget.style.display = "none";
                                                }}
                                            />
                                        )}

                                        <h3>{item.title}</h3>
                                        <p>
                                            {item.description || "Explore more about CITS."}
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

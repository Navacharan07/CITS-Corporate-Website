
import { useEffect, useState } from "react";
import { Handshake } from "lucide-react";

import api from "../services/api";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";

export default function ClientsPartners() {
    const [partners, setPartners] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPartners = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/admin/partners/public");

                const data =
                    response.data?.partners ??
                    response.data?.clients ??
                    [];

                setPartners(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Partners loading error:", err);
                setError("Unable to load clients and partners.");
            } finally {
                setLoading(false);
            }
        };

        fetchPartners();
    }, []);

    return (
        <>
            <Navbar />

            <main>
                <section className="services-section section-padding">
                    <div className="section-container">
                        <div className="section-heading">
                            <span className="section-label">OUR NETWORK</span>
                            <h2>Clients & Partners</h2>
                            <p>
                                Meet the organizations and partners connected
                                with Cloud Infratech Solutions.
                            </p>
                        </div>

                        {loading && (
                            <p className="service-message">
                                Loading clients and partners...
                            </p>
                        )}

                        {!loading && error && (
                            <p className="service-message">{error}</p>
                        )}

                        {!loading && !error && partners.length === 0 && (
                            <p className="service-message">
                                No clients or partners are currently available.
                            </p>
                        )}

                        {!loading && !error && partners.length > 0 && (
                            <div className="services-grid">
                                {partners.map((partner, index) => (
                                    <article
                                        className="service-card"
                                        key={partner.partner_id ?? partner.client_id ?? index}
                                    >
                                        <div className="service-icon">
                                            <Handshake size={30} />
                                        </div>

                                        {partner.logo_url && (
                                            <img
                                                src={partner.logo_url}
                                                alt={partner.name || partner.partner_name || "Partner"}
                                                loading="lazy"
                                                style={{
                                                    width: "100%",
                                                    height: "120px",
                                                    objectFit: "contain",
                                                    marginBottom: "15px"
                                                }}
                                                onError={(event) => {
                                                    event.currentTarget.style.display = "none";
                                                }}
                                            />
                                        )}

                                        <h3>
                                            {partner.name ||
                                                partner.partner_name ||
                                                partner.client_name ||
                                                "Organization"}
                                        </h3>

                                        <p>
                                            {partner.description ||
                                                partner.partnership_type ||
                                                "Our valued client and partner."}
                                        </p>

                                        {partner.website && (
                                            <a
                                                href={partner.website}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-link"
                                            >
                                                Visit Website →
                                            </a>
                                        )}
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

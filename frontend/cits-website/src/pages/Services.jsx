
import { useEffect, useState } from "react";
import {
    ArrowRight,
    Cloud,
    ShieldCheck,
    Code2,
    Database,
    Globe,
    Server,
    Monitor,
    Cpu,
    Lock,
    Settings,
    Layers,
    BriefcaseBusiness
} from "lucide-react";

import { Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";

function getServiceIcon(service) {
    const name = `${service.service_name || ""} ${service.icon || ""}`.toLowerCase();

    if (name.includes("cloud")) return <Cloud size={30} />;
    if (name.includes("security") || name.includes("cyber")) return <ShieldCheck size={30} />;
    if (name.includes("software") || name.includes("development")) return <Code2 size={30} />;
    if (name.includes("database") || name.includes("data")) return <Database size={30} />;
    if (name.includes("network")) return <Globe size={30} />;
    if (name.includes("server") || name.includes("infrastructure")) return <Server size={30} />;
    if (name.includes("web") || name.includes("design")) return <Monitor size={30} />;
    if (name.includes("AI") || name.includes("artificial") || name.includes("machine")) return <Cpu size={30} />;
    if (name.includes("lock") || name.includes("protection")) return <Lock size={30} />;
    if (name.includes("support") || name.includes("management")) return <Settings size={30} />;
    if (name.includes("solution")) return <Layers size={30} />;

    return <BriefcaseBusiness size={30} />;
}

export default function Services() {
    const [services, setServices] = useState([]);
    const [loadingServices, setLoadingServices] = useState(true);
    const [serviceError, setServiceError] = useState("");

    useEffect(() => {
        const fetchServices = async () => {
            try {
                setLoadingServices(true);
                setServiceError("");

                const response = await api.get("/admin/services/public");

                setServices(
                    Array.isArray(response.data?.services)
                        ? response.data.services
                        : []
                );
            } catch (error) {
                console.error("Services loading error:", error);
                setServiceError("Unable to load services. Please try again later.");
            } finally {
                setLoadingServices(false);
            }
        };

        fetchServices();
    }, []);

    return (
        <>
            <Navbar />

            <main>
                <section className="services-section section-padding" id="services">
                    <div className="section-container">

                        <div className="section-heading">
                            <span className="section-label">WHAT WE DO</span>
                            <h2>Technology Solutions That Drive Growth</h2>
                            <p>
                                Practical and innovative technology services
                                designed around your business needs.
                            </p>
                        </div>

                        {loadingServices && (
                            <p className="service-message">Loading services...</p>
                        )}

                        {!loadingServices && serviceError && (
                            <p className="service-message">{serviceError}</p>
                        )}

                        {!loadingServices && !serviceError && services.length === 0 && (
                            <p className="service-message">
                                No services are currently available.
                            </p>
                        )}

                        {!loadingServices && !serviceError && services.length > 0 && (
                            <div className="services-grid">
                                {services.map((service) => (
                                    <article
                                        className="service-card"
                                        key={service.service_id}
                                    >
                                        <div className="service-icon">
                                            {getServiceIcon(service)}
                                        </div>

                                        <h3>{service.service_name}</h3>

                                        <p>
                                            {service.description ||
                                                "Contact CITS to learn more about this service."}
                                        </p>

                                        <Link to="/contact">
                                            Explore Service <ArrowRight size={17} />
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

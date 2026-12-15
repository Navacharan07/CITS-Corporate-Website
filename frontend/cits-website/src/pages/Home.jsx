
import {
    Cloud,
    ShieldCheck,
    Globe,
    Headset,
    CheckCircle2,
    ArrowRight
} from "lucide-react";

import { Link } from "react-router-dom";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";

export default function Home() {
    return (
        <>
            <Navbar />

            <main>
                {/* HERO */}
                <section className="hero" id="home">
                    <div className="hero-container">

                        <div className="hero-content">
                            <div className="hero-tag">
                                <span></span>
                                INNOVATION · TECHNOLOGY · GROWTH
                            </div>

                            <h1>
                                Building a Smarter
                                <span> Digital Future</span>
                                for Your Business
                            </h1>

                            <p>
                                Empowering businesses through innovative IT solutions,
                                cloud infrastructure and digital transformation.
                            </p>

                            <div className="hero-actions">
                                <Link to="/services" className="primary-button">
                                    Explore Our Services <ArrowRight size={18} />
                                </Link>

                                <Link to="/about" className="secondary-button">
                                    Discover CITS
                                </Link>
                            </div>

                            <div className="hero-trust">
                                <CheckCircle2 size={18} />
                                Reliable Technology. Real Business Impact.
                            </div>
                        </div>

                        <div className="hero-visual">
                            <div className="visual-circle circle-one"></div>
                            <div className="visual-circle circle-two"></div>

                            <div className="technology-card">
                                <div className="technology-icon">
                                    <Cloud size={58} />
                                </div>

                                <h3>Technology That Moves You Forward</h3>
                                <p>Smart infrastructure for a connected world.</p>

                                <div className="technology-items">
                                    <span><ShieldCheck size={17} /> Secure</span>
                                    <span><Globe size={17} /> Scalable</span>
                                    <span><Headset size={17} /> Reliable</span>
                                </div>
                            </div>

                            <div className="floating-card">
                                <CheckCircle2 size={21} />
                                <div>
                                    <strong>Innovation First</strong>
                                    <small>Solutions built for tomorrow</small>
                                </div>
                            </div>
                        </div>

                    </div>
                </section>

                {/* STATS */}
                <section className="stats-section">
                    <div className="stats-container">
                        <div className="stat-item">
                            <h2>10+</h2>
                            <p>Technology Solutions</p>
                        </div>

                        <div className="stat-item">
                            <h2>24/7</h2>
                            <p>Support Mindset</p>
                        </div>

                        <div className="stat-item">
                            <h2>100%</h2>
                            <p>Commitment</p>
                        </div>

                        <div className="stat-item">
                            <h2>∞</h2>
                            <p>Possibilities</p>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}

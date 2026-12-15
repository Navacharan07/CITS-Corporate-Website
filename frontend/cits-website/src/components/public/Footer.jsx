
import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="footer" id="contact">
            <div className="section-container footer-grid">

                <div className="footer-brand">
                    <Link to="/" className="brand footer-logo">
                        <div className="brand-logo">C</div>
                        <div>
                            <h2>CITS</h2>
                            <span>Cloud Infratech Solutions</span>
                        </div>
                    </Link>

                    <p>
                        Delivering innovative technology solutions for
                        a smarter and more connected future.
                    </p>
                </div>

                <div>
                    <h3>Quick Links</h3>
                    <Link to="/">Home</Link>
                    <Link to="/about">About Us</Link>
                    <Link to="/services">Services</Link>
                    <Link to="/projects">Projects</Link>
                    <Link to="/gallery">Gallery</Link>
                </div>

                <div>
                    <h3>Explore</h3>
                    <Link to="/press-releases">Press Releases</Link>
                    <Link to="/careers">Careers</Link>
                    <Link to="/apply">Apply Now</Link>
                    <Link to="/clients-partners">Clients & Partners</Link>
                    <Link to="/contact">Contact Us</Link>
                </div>

                <div>
                    <h3>Contact</h3>
                    <p>Cloud Infratech Solutions</p>
                    <p>Contact details will be connected here.</p>
                </div>

            </div>

            <div className="footer-bottom">
                <p>
                    © {new Date().getFullYear()} CITS – Cloud Infratech Solutions.
                    All rights reserved.
                </p>
            </div>
        </footer>
    );
}

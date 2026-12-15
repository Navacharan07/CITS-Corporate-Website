
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ArrowRight, LockKeyhole } from "lucide-react";

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="navbar">
            <div className="nav-container">

                {/* BRAND */}
                <Link to="/" className="brand" onClick={closeMenu}>
                    <div className="brand-logo">C</div>
                    <div>
                        <h2>CITS</h2>
                        <span>Cloud Infratech Solutions</span>
                    </div>
                </Link>

                {/* MOBILE MENU */}
                <button
                    className="menu-toggle"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                >
                    {menuOpen ? <X /> : <Menu />}
                </button>

                {/* NAVIGATION LINKS */}
                <nav className={menuOpen ? "nav-links active" : "nav-links"}>

                    <Link to="/" onClick={closeMenu}>Home</Link>
                    <Link to="/about" onClick={closeMenu}>About Us</Link>
                    <Link to="/services" onClick={closeMenu}>Services</Link>
                    <Link to="/projects" onClick={closeMenu}>Projects</Link>
                    <Link to="/gallery" onClick={closeMenu}>Gallery</Link>
                    <Link to="/press-releases" onClick={closeMenu}>Press Releases</Link>
                    <Link to="/careers" onClick={closeMenu}>Careers</Link>
                    <Link to="/apply" onClick={closeMenu}>Apply Now</Link>
                    <Link to="/clients-partners" onClick={closeMenu}>
                        Clients & Partners
                    </Link>
                    <Link to="/contact" onClick={closeMenu}>Contact</Link>

                    {/* ADMIN LOGIN BUTTON */}
                    <Link
                        to="/admin/login"
                        className="nav-button admin-login-button"
                        onClick={closeMenu}
                    >
                        <LockKeyhole size={16} />
                        Admin Login
                    </Link>

                    {/* GET IN TOUCH BUTTON */}
                    <Link
                        to="/contact"
                        className="nav-button"
                        onClick={closeMenu}
                    >
                        Get In Touch <ArrowRight size={16} />
                    </Link>

                </nav>

            </div>
        </header>
    );
}

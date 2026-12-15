 
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import PublicWebsite from "./PublicWebsite";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Projects from "./pages/Projects";
import Gallery from "./pages/Gallery";
import PressReleases from "./pages/PressReleases";
import Careers from "./pages/Careers";
import Apply from "./pages/Apply";
import ClientsPartners from "./pages/ClientsPartners";
import Contact from "./pages/Contact";

function ProtectedRoute({ children }) {
    const token = localStorage.getItem("cits_admin_token");

    if (!token) {
        return <Navigate to="/admin/login" replace />;
    }

    return children;
}

function PagePlaceholder({ title }) {
    return (
        <div style={{ padding: "100px 30px", textAlign: "center" }}>
            <h1>{title}</h1>
            <p>This page is being configured.</p>
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Website */}
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/gallery" element={<Gallery />} />
                <Route path="/press-releases" element={<PressReleases />} />
                <Route path="/careers" element={<Careers />} />
                <Route path="/apply" element={<Apply />} />
                <Route path="/clients-partners" element={<ClientsPartners />} />
                <Route path="/contact" element={<Contact />} />

                {/* Admin */}
                <Route path="/admin/login" element={<AdminLogin />} />

                <Route
                    path="/admin/dashboard"
                    element={
                        <ProtectedRoute>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

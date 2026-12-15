
import { useState } from "react";
import { MapPin, Mail, Phone, Send, CheckCircle } from "lucide-react";

import api from "../services/api";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";

export default function Contact() {
    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
    });

    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setSuccess("");
            setError("");

            await api.post("/enquiries", formData);

            setSuccess("Your enquiry has been submitted successfully!");

            setFormData({
                full_name: "",
                email: "",
                phone: "",
                subject: "",
                message: ""
            });
        } catch (err) {
            console.error("Contact enquiry error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to submit your enquiry. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Navbar />

            <main>
                <section className="services-section section-padding">
                    <div className="section-container">

                        <div className="section-heading">
                            <span className="section-label">GET IN TOUCH</span>
                            <h2>Contact Us</h2>
                            <p>
                                Have a question or need assistance?
                                Send us your enquiry and our team will connect with you.
                            </p>
                        </div>

                        <div className="services-grid">

                            <div className="service-card">
                                <div className="service-icon">
                                    <MapPin size={28} />
                                </div>

                                <h3>Our Company</h3>
                                <p>Cloud Infratech Solutions</p>

                                <div className="service-icon">
                                    <Mail size={28} />
                                </div>

                                <h3>Email</h3>
                                <p>Contact details will be updated here.</p>

                                <div className="service-icon">
                                    <Phone size={28} />
                                </div>

                                <h3>Phone</h3>
                                <p>Contact details will be updated here.</p>
                            </div>

                            <div className="service-card">
                                <h3>Send Us an Enquiry</h3>

                                <form onSubmit={handleSubmit}>

                                    <input
                                        type="text"
                                        name="full_name"
                                        placeholder="Your Full Name"
                                        value={formData.full_name}
                                        onChange={handleChange}
                                        required
                                        style={inputStyle}
                                    />

                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Your Email Address"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        style={inputStyle}
                                    />

                                    <input
                                        type="tel"
                                        name="phone"
                                        placeholder="Your Phone Number"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                        style={inputStyle}
                                    />

                                    <input
                                        type="text"
                                        name="subject"
                                        placeholder="Subject"
                                        value={formData.subject}
                                        onChange={handleChange}
                                        required
                                        style={inputStyle}
                                    />

                                    <textarea
                                        name="message"
                                        placeholder="Write your message..."
                                        value={formData.message}
                                        onChange={handleChange}
                                        required
                                        rows="5"
                                        style={{
                                            ...inputStyle,
                                            resize: "vertical"
                                        }}
                                    />

                                    {success && (
                                        <p style={{ color: "green" }}>
                                            <CheckCircle size={16} /> {success}
                                        </p>
                                    )}

                                    {error && (
                                        <p style={{ color: "red" }}>
                                            {error}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        className="primary-btn"
                                        disabled={submitting}
                                    >
                                        {submitting
                                            ? "Submitting..."
                                            : "Submit Enquiry"}

                                        <Send size={17} />
                                    </button>

                                </form>
                            </div>

                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
}

const inputStyle = {
    width: "100%",
    padding: "13px 15px",
    marginBottom: "15px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    fontSize: "15px",
    fontFamily: "inherit",
    boxSizing: "border-box"
};

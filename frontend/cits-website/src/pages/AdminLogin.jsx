
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, Mail, Eye, EyeOff, LogIn } from "lucide-react";
import { adminAPI } from "../services/api";

export default function AdminLogin() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (event) => {
        event.preventDefault();

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await adminAPI.login({
                email: email.trim(),
                password
            });

            const data = response?.data;

            if (!data?.success || !data?.token) {
                setError(data?.message || "Invalid email or password.");
                return;
            }

            // Use the same authentication keys throughout the app.
            localStorage.setItem("cits_admin_token", data.token);
            localStorage.setItem(
                "cits_admin",
                JSON.stringify(data.admin || {})
            );

            navigate("/admin/dashboard", { replace: true });
        } catch (err) {
            console.error("Admin login error:", err);

            setError(
                err.response?.data?.message ||
                "Login failed. Please check your email and password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.loginCard}>
                <div style={styles.logo}>
                    CITS
                </div>

                <h1 style={styles.heading}>Admin Login</h1>

                <p style={styles.subtitle}>
                    Sign in to access the CITS administration panel.
                </p>

                {error && (
                    <div style={styles.error}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <label style={styles.label}>Email Address</label>

                    <div style={styles.inputWrapper}>
                        <Mail size={18} color="#64748b" />

                        <input
                            type="email"
                            placeholder="Enter admin email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            style={styles.input}
                            autoComplete="username"
                            required
                        />
                    </div>

                    <label style={styles.label}>Password</label>

                    <div style={styles.inputWrapper}>
                        <LockKeyhole size={18} color="#64748b" />

                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={styles.input}
                            autoComplete="current-password"
                            required
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            style={styles.eyeButton}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword
                                ? <EyeOff size={18} />
                                : <Eye size={18} />
                            }
                        </button>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            ...styles.loginButton,
                            opacity: loading ? 0.7 : 1,
                            cursor: loading ? "not-allowed" : "pointer"
                        }}
                    >
                        <LogIn size={18} />
                        {loading ? "Signing in..." : "Login"}
                    </button>
                </form>

                <p style={styles.footer}>
                    © {new Date().getFullYear()} CITS Cloud Infratech Solutions
                </p>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px",
        background: "linear-gradient(135deg, #eff6ff, #dbeafe, #f8fafc)",
        fontFamily: "Arial, sans-serif",
        boxSizing: "border-box"
    },

    loginCard: {
        width: "100%",
        maxWidth: "420px",
        padding: "38px",
        background: "#ffffff",
        borderRadius: "16px",
        boxShadow: "0 15px 45px rgba(15, 23, 42, 0.12)",
        boxSizing: "border-box"
    },

    logo: {
        width: "65px",
        height: "65px",
        borderRadius: "14px",
        background: "#1d4ed8",
        color: "#ffffff",
        display: "grid",
        placeItems: "center",
        fontSize: "23px",
        fontWeight: "800",
        margin: "0 auto 20px"
    },

    heading: {
        textAlign: "center",
        color: "#0f172a",
        fontSize: "27px",
        margin: "0 0 9px"
    },

    subtitle: {
        textAlign: "center",
        color: "#64748b",
        fontSize: "14px",
        lineHeight: 1.6,
        marginBottom: "28px"
    },

    label: {
        display: "block",
        fontSize: "14px",
        fontWeight: "600",
        color: "#334155",
        marginBottom: "8px",
        marginTop: "18px"
    },

    inputWrapper: {
        display: "flex",
        alignItems: "center",
        gap: "10px",
        border: "1px solid #cbd5e1",
        borderRadius: "9px",
        padding: "0 12px",
        height: "48px",
        background: "#ffffff"
    },

    input: {
        flex: 1,
        minWidth: 0,
        border: "none",
        outline: "none",
        fontSize: "14px",
        color: "#0f172a",
        background: "transparent"
    },

    eyeButton: {
        border: "none",
        background: "transparent",
        color: "#64748b",
        cursor: "pointer",
        display: "flex",
        alignItems: "center"
    },

    loginButton: {
        width: "100%",
        height: "49px",
        marginTop: "27px",
        border: "none",
        borderRadius: "9px",
        background: "#1d4ed8",
        color: "#ffffff",
        fontSize: "15px",
        fontWeight: "700",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "9px"
    },

    error: {
        background: "#fef2f2",
        border: "1px solid #fecaca",
        color: "#b91c1c",
        padding: "11px",
        borderRadius: "8px",
        fontSize: "13px",
        marginBottom: "15px"
    },

    footer: {
        textAlign: "center",
        color: "#94a3b8",
        fontSize: "11px",
        marginTop: "27px",
        marginBottom: 0
    }
};

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import { useAuth, currentRole } from "../AuthContext";

export default function Login() {
    const [mode, setMode] = useState("login"); // "login" | "register"
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    async function submit(e) {
        e.preventDefault();
        setError("");
        if (mode === "register" && password !== confirm) {
            setError("Passwords do not match");
            return;
        }
        setLoading(true);
        try {
            if (mode === "register") {
                await apiFetch("/api/auth/register", {
                    method: "POST",
                    body: { email, password, role: "CUSTOMER" },
                });
            }
            const res = await apiFetch("/api/auth/login", {
                method: "POST",
                body: { email, password },
            });
            login(res.token);
            const role = currentRole();
            navigate(role === "STORE_OWNER" ? "/owner" : role === "ADMIN" ? "/admin/products" : "/search");
        } catch (err) {
            setError(err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-wrap">
            <form className="card auth-card" onSubmit={submit}>
                <h1>Baskt</h1>
                <p className="muted">Find groceries near you</p>

                <label>Email
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                           required autoFocus />
                </label>
                <label>Password
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                           required />
                </label>
                {mode === "register" && (
                    <label>Confirm password
                        <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
                               required />
                    </label>
                )}

                {error && <p className="error">{error}</p>}

                <button className="primary" disabled={loading}>
                    {loading ? (mode === "login" ? "Signing in…" : "Creating account…") : mode === "login" ? "Sign in" : "Create account"}
                </button>

                <p className="switch">
                    {mode === "login" ? "New here? " : "Already have an account? "}
                    <button type="button" className="link" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
                        {mode === "login" ? "Create an account" : "Sign in"}
                    </button>
                </p>
            </form>
        </div>
    );
}
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleHome = { user: "/dashboard", agent: "/agent", admin: "/admin" };

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      navigate(roleHome[data.role] || "/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-brandpanel">
        <Link to="/" className="brand" style={{ color: "#f3efe3" }}>
          <span className="brand-mark">CD</span>
          CivicDesk
        </Link>
        <div>
          <span className="stamp">Tracking &middot; Resolution &middot; Accountability</span>
          <h2 style={{ color: "#fff", marginTop: 16, fontSize: "1.6rem", maxWidth: 360 }}>
            Every complaint gets a number, an owner, and a status.
          </h2>
        </div>
        <p style={{ color: "rgba(243,239,227,0.6)", fontSize: "0.82rem" }}>
          &copy; {new Date().getFullYear()} CivicDesk Complaint Registration
        </p>
      </div>

      <div className="auth-formpanel">
        <div className="auth-card card">
          <span className="eyebrow">Welcome back</span>
          <h2 style={{ marginBottom: 22 }}>Log in to your account</h2>

          {error && <div className="alert alert-danger">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
            </div>
            <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: "0.88rem", color: "var(--slate)" }}>
            Don&apos;t have an account? <Link to="/register" style={{ color: "var(--deep)", fontWeight: 600 }}>Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;

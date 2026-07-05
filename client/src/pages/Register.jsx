import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const departments = ["Municipal Corporation", "Electricity", "Police", "Water Supply", "Sanitation"];
const roleHome = { user: "/dashboard", agent: "/agent" };

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("user");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    department: departments[0],
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const data = await register({ ...form, role });
      if (role === "agent" && !data.isApproved) {
        setSuccess("Registration successful. Your account is pending admin approval before you can log in.");
        setLoading(false);
        return;
      }
      navigate(roleHome[data.role] || "/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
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
          <span className="stamp">Citizens &middot; Officers &middot; Departments</span>
          <h2 style={{ color: "#fff", marginTop: 16, fontSize: "1.6rem", maxWidth: 360 }}>
            One account, a clear record of everything you file or resolve.
          </h2>
        </div>
        <p style={{ color: "rgba(243,239,227,0.6)", fontSize: "0.82rem" }}>
          &copy; {new Date().getFullYear()} CivicDesk Complaint Registration
        </p>
      </div>

      <div className="auth-formpanel">
        <div className="auth-card card">
          <span className="eyebrow">Create an account</span>
          <h2 style={{ marginBottom: 18 }}>Register</h2>

          <div className="tabs" style={{ marginBottom: 20 }}>
            <div className={`tab ${role === "user" ? "active" : ""}`} onClick={() => setRole("user")}>
              I'm a citizen
            </div>
            <div className={`tab ${role === "agent" ? "active" : ""}`} onClick={() => setRole("agent")}>
              I'm a department officer
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-ok">{success}</div>}

          {!success && (
            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input id="name" name="name" required value={form.name} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={handleChange}
                />
              </div>
              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="address">Address</label>
                <input id="address" name="address" value={form.address} onChange={handleChange} />
              </div>

              {role === "agent" && (
                <div className="field">
                  <label htmlFor="department">Department</label>
                  <select id="department" name="department" value={form.department} onChange={handleChange}>
                    {departments.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <span className="field-hint">
                    Agent accounts require admin approval before you can log in.
                  </span>
                </div>
              )}

              <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
                {loading ? "Creating account..." : "Create account"}
              </button>
            </form>
          )}

          <p style={{ marginTop: 18, fontSize: "0.88rem", color: "var(--slate)" }}>
            Already have an account? <Link to="/login" style={{ color: "var(--deep)", fontWeight: 600 }}>Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const features = [
  {
    idx: "01",
    title: "Lodge a complaint in minutes",
    body: "Pick a department, describe the issue, attach a photo, and get a tracking number instantly.",
  },
  {
    idx: "02",
    title: "Follow it in real time",
    body: "Every complaint moves through Pending, Assigned, In Progress, and Resolved, visible on your dashboard.",
  },
  {
    idx: "03",
    title: "Talk to the assigned officer",
    body: "A built-in chat thread keeps you and the officer on the same page until the issue is closed.",
  },
  {
    idx: "04",
    title: "Departments stay accountable",
    body: "Admins route complaints to verified officers and track resolution across every category.",
  },
];

const roleHome = { user: "/dashboard", agent: "/agent", admin: "/admin" };

const Landing = () => {
  const { user } = useAuth();

  return (
    <div className="page" style={{ padding: 0 }}>
      <section className="hero">
        <div className="container">
          <span className="stamp">Municipal &middot; Electricity &middot; Police &middot; Utilities</span>
          <h1 style={{ marginTop: 18 }}>A single desk for every complaint you file with the city.</h1>
          <p className="lede">
            CivicDesk gives citizens, field officers, and administrators one shared record of every
            complaint, from submission to resolution, with a tracking number stamped on day one.
          </p>
          <div className="hero-actions">
            {user ? (
              <Link to={roleHome[user.role]} className="btn btn-amber">
                Go to your dashboard
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-amber">
                  Register a complaint
                </Link>
                <Link
                  to="/login"
                  className="btn btn-outline"
                  style={{ color: "#f3efe3", borderColor: "rgba(243,239,227,0.35)" }}
                >
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="container">
        <div className="feature-grid">
          {features.map((f) => (
            <div className="feature-card" key={f.idx}>
              <span className="idx">{f.idx}</span>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ height: 80 }} />
    </div>
  );
};

export default Landing;

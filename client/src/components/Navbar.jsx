import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleHome = { user: "/dashboard", agent: "/agent", admin: "/admin" };

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to={user ? roleHome[user.role] : "/"} className="brand">
          <span className="brand-mark">CD</span>
          CivicDesk
        </Link>

        {user ? (
          <nav className="nav-links">
            <Link
              to={roleHome[user.role]}
              className={`nav-link ${location.pathname === roleHome[user.role] ? "active" : ""}`}
            >
              Dashboard
            </Link>
            {user.role === "user" && (
              <Link
                to="/dashboard/lodge"
                className={`nav-link ${location.pathname === "/dashboard/lodge" ? "active" : ""}`}
              >
                Lodge complaint
              </Link>
            )}
          </nav>
        ) : null}

        <div className="nav-user">
          {user ? (
            <>
              <span>{user.name}</span>
              <span className="role-chip">{user.role}</span>
              <button className="btn btn-outline btn-sm" onClick={handleLogout} style={{ color: "#f3efe3", borderColor: "rgba(243,239,227,0.35)" }}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Log in
              </Link>
              <Link to="/register" className="btn btn-amber btn-sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

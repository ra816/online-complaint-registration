import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Wraps a route so it's only reachable by logged-in users, optionally
// restricted to a set of roles. Usage:
//   <PrivateRoute roles={["admin"]}><AdminDashboard /></PrivateRoute>
const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="center-loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default PrivateRoute;

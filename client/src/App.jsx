import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import PrivateRoute from "./components/PrivateRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";

import UserDashboard from "./pages/user/UserDashboard";
import LodgeComplaint from "./pages/user/LodgeComplaint";
import ComplaintDetail from "./pages/user/ComplaintDetail";

import AgentDashboard from "./pages/agent/AgentDashboard";
import AgentComplaintDetail from "./pages/agent/AgentComplaintDetail";

import AdminDashboard from "./pages/admin/AdminDashboard";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <PrivateRoute roles={["user"]}>
              <UserDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/dashboard/lodge"
          element={
            <PrivateRoute roles={["user"]}>
              <LodgeComplaint />
            </PrivateRoute>
          }
        />
        <Route
          path="/dashboard/complaints/:id"
          element={
            <PrivateRoute roles={["user"]}>
              <ComplaintDetail />
            </PrivateRoute>
          }
        />

        <Route
          path="/agent"
          element={
            <PrivateRoute roles={["agent"]}>
              <AgentDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/agent/complaints/:id"
          element={
            <PrivateRoute roles={["agent"]}>
              <AgentComplaintDetail />
            </PrivateRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <PrivateRoute roles={["admin"]}>
              <AdminDashboard />
            </PrivateRoute>
          }
        />

        <Route path="*" element={<Landing />} />
      </Routes>
    </>
  );
}

export default App;

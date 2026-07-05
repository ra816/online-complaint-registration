import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import PriorityBadge from "../../components/PriorityBadge";

const UserDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const res = await api.get("/complaints/my");
      setComplaints(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const stats = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === "Pending").length;
    const inProgress = complaints.filter((c) => ["Assigned", "In Progress"].includes(c.status)).length;
    const resolved = complaints.filter((c) => c.status === "Resolved").length;
    return { total, pending, inProgress, resolved };
  }, [complaints]);

  const filtered = complaints.filter((c) => filter === "All" || c.status === filter);
  const statuses = ["All", "Pending", "Assigned", "In Progress", "Resolved", "Rejected"];

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Your complaints</span>
            <h1>Dashboard</h1>
          </div>
          <Link to="/dashboard/lodge" className="btn btn-amber">
            + Lodge a new complaint
          </Link>
        </div>

        <div className="stat-strip">
          <div className="stat-box">
            <div className="num">{stats.total}</div>
            <div className="label">Total filed</div>
          </div>
          <div className="stat-box">
            <div className="num">{stats.pending}</div>
            <div className="label">Pending review</div>
          </div>
          <div className="stat-box">
            <div className="num">{stats.inProgress}</div>
            <div className="label">Being worked on</div>
          </div>
          <div className="stat-box">
            <div className="num">{stats.resolved}</div>
            <div className="label">Resolved</div>
          </div>
        </div>

        <div className="tabs">
          {statuses.map((s) => (
            <div key={s} className={`tab ${filter === s ? "active" : ""}`} onClick={() => setFilter(s)}>
              {s}
            </div>
          ))}
        </div>

        {loading ? (
          <div className="center-loading">Loading your complaints...</div>
        ) : filtered.length === 0 ? (
          <div className="empty">
            <p>No complaints here yet.</p>
            <Link to="/dashboard/lodge" className="btn btn-primary btn-sm" style={{ marginTop: 14 }}>
              Lodge your first complaint
            </Link>
          </div>
        ) : (
          <div className="ledger">
            {filtered.map((c) => (
              <Link to={`/dashboard/complaints/${c._id}`} key={c._id} className={`ledger-row status-${c.status.replace(/\s/g, "")}`}>
                <div>
                  <div className="ledger-track">{c.trackingNumber}</div>
                  <div className="ledger-title">{c.title}</div>
                  <div className="ledger-meta">
                    <span>{c.category}</span>
                    <span>Filed {new Date(c.createdAt).toLocaleDateString()}</span>
                    {c.assignedAgent && <span>Agent: {c.assignedAgent.name}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "flex-end" }}>
                  <PriorityBadge priority={c.priority} />
                  <StatusBadge status={c.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;

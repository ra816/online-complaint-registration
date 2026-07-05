import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import PriorityBadge from "../../components/PriorityBadge";

const AgentDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/complaints/assigned");
      setComplaints(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const total = complaints.length;
    const open = complaints.filter((c) => ["Assigned", "In Progress"].includes(c.status)).length;
    const resolved = complaints.filter((c) => c.status === "Resolved").length;
    return { total, open, resolved };
  }, [complaints]);

  const statuses = ["All", "Assigned", "In Progress", "Resolved", "Rejected"];
  const filtered = complaints.filter((c) => filter === "All" || c.status === filter);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Officer dashboard</span>
            <h1>Assigned complaints</h1>
          </div>
        </div>

        <div className="stat-strip">
          <div className="stat-box">
            <div className="num">{stats.total}</div>
            <div className="label">Total assigned</div>
          </div>
          <div className="stat-box">
            <div className="num">{stats.open}</div>
            <div className="label">Open cases</div>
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
          <div className="center-loading">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="empty">No complaints in this view.</div>
        ) : (
          <div className="ledger">
            {filtered.map((c) => (
              <Link to={`/agent/complaints/${c._id}`} key={c._id} className={`ledger-row status-${c.status.replace(/\s/g, "")}`}>
                <div>
                  <div className="ledger-track">{c.trackingNumber}</div>
                  <div className="ledger-title">{c.title}</div>
                  <div className="ledger-meta">
                    <span>{c.category}</span>
                    <span>Filed by {c.user?.name}</span>
                    <span>{new Date(c.createdAt).toLocaleDateString()}</span>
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

export default AgentDashboard;

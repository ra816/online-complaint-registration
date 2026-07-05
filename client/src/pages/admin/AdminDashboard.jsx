import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import PriorityBadge from "../../components/PriorityBadge";

const tabs = ["Complaints", "Agents", "Citizens"];

const AdminDashboard = () => {
  const [tab, setTab] = useState("Complaints");
  const [complaints, setComplaints] = useState([]);
  const [agents, setAgents] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [assigningId, setAssigningId] = useState(null);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [message, setMessage] = useState("");

  const loadAll = async () => {
    setLoading(true);
    const [cRes, aRes, uRes] = await Promise.all([
      api.get("/complaints"),
      api.get("/users/agents"),
      api.get("/users"),
    ]);
    setComplaints(cRes.data);
    setAgents(aRes.data);
    setUsers(uRes.data);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const stats = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === "Pending").length;
    const resolved = complaints.filter((c) => c.status === "Resolved").length;
    const pendingAgents = agents.filter((a) => !a.isApproved).length;
    return { total, pending, resolved, pendingAgents };
  }, [complaints, agents]);

  const statuses = ["All", "Pending", "Assigned", "In Progress", "Resolved", "Rejected"];
  const filteredComplaints = complaints.filter((c) => statusFilter === "All" || c.status === statusFilter);
  const approvedAgents = agents.filter((a) => a.isApproved);

  const handleAssign = async (complaintId) => {
    if (!selectedAgent) return;
    await api.put(`/complaints/${complaintId}/assign`, { agentId: selectedAgent });
    setAssigningId(null);
    setSelectedAgent("");
    loadAll();
  };

  const handleApprove = async (agentId, approve) => {
    await api.put(`/users/agents/${agentId}/approve`, { isApproved: approve });
    loadAll();
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="eyebrow">Administration</span>
            <h1>Platform overview</h1>
          </div>
        </div>

        <div className="stat-strip">
          <div className="stat-box">
            <div className="num">{stats.total}</div>
            <div className="label">Total complaints</div>
          </div>
          <div className="stat-box">
            <div className="num">{stats.pending}</div>
            <div className="label">Awaiting assignment</div>
          </div>
          <div className="stat-box">
            <div className="num">{stats.resolved}</div>
            <div className="label">Resolved</div>
          </div>
          <div className="stat-box">
            <div className="num">{stats.pendingAgents}</div>
            <div className="label">Agents pending approval</div>
          </div>
        </div>

        <div className="tabs">
          {tabs.map((t) => (
            <div key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
              {t}
            </div>
          ))}
        </div>

        {message && <div className="alert alert-ok">{message}</div>}

        {loading ? (
          <div className="center-loading">Loading...</div>
        ) : tab === "Complaints" ? (
          <>
            <div className="tabs" style={{ borderBottom: "none", marginBottom: 16 }}>
              {statuses.map((s) => (
                <div key={s} className={`tab ${statusFilter === s ? "active" : ""}`} onClick={() => setStatusFilter(s)}>
                  {s}
                </div>
              ))}
            </div>

            {filteredComplaints.length === 0 ? (
              <div className="empty">No complaints in this view.</div>
            ) : (
              <div className="ledger">
                {filteredComplaints.map((c) => (
                  <div key={c._id} className={`ledger-row status-${c.status.replace(/\s/g, "")}`} style={{ cursor: "default" }}>
                    <div>
                      <div className="ledger-track">{c.trackingNumber}</div>
                      <div className="ledger-title">{c.title}</div>
                      <div className="ledger-meta">
                        <span>{c.category}</span>
                        <span>Citizen: {c.user?.name}</span>
                        <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                        {c.assignedAgent && <span>Agent: {c.assignedAgent.name}</span>}
                      </div>

                      {assigningId === c._id && (
                        <div style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "center" }}>
                          <select value={selectedAgent} onChange={(e) => setSelectedAgent(e.target.value)}>
                            <option value="">Select an agent...</option>
                            {approvedAgents.map((a) => (
                              <option key={a._id} value={a._id}>
                                {a.name} — {a.department}
                              </option>
                            ))}
                          </select>
                          <button className="btn btn-primary btn-sm" onClick={() => handleAssign(c._id)}>
                            Confirm
                          </button>
                          <button className="btn btn-outline btn-sm" onClick={() => setAssigningId(null)}>
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: 8, flexDirection: "column", alignItems: "flex-end" }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <PriorityBadge priority={c.priority} />
                        <StatusBadge status={c.status} />
                      </div>
                      {c.status !== "Resolved" && c.status !== "Rejected" && assigningId !== c._id && (
                        <button className="btn btn-outline btn-sm" onClick={() => setAssigningId(c._id)}>
                          {c.assignedAgent ? "Reassign" : "Assign agent"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : tab === "Agents" ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((a) => (
                  <tr key={a._id}>
                    <td>{a.name}</td>
                    <td>{a.email}</td>
                    <td>{a.department || "—"}</td>
                    <td>
                      {a.isApproved ? (
                        <span className="badge badge-Resolved">Approved</span>
                      ) : (
                        <span className="badge badge-Pending">Pending</span>
                      )}
                    </td>
                    <td>
                      {a.isApproved ? (
                        <button className="btn btn-outline btn-sm" onClick={() => handleApprove(a._id, false)}>
                          Revoke
                        </button>
                      ) : (
                        <button className="btn btn-primary btn-sm" onClick={() => handleApprove(a._id, true)}>
                          Approve
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || "—"}</td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

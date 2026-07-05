import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import PriorityBadge from "../../components/PriorityBadge";
import ChatWindow from "../../components/ChatWindow";

const statusOptions = ["Assigned", "In Progress", "Resolved", "Rejected"];

const AgentComplaintDetail = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    const res = await api.get(`/complaints/${id}`);
    setComplaint(res.data);
    setStatus(res.data.status);
    setNotes(res.data.resolutionNotes || "");
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await api.put(`/complaints/${id}/status`, { status, resolutionNotes: notes });
      setMessage("Complaint updated.");
      load();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not update complaint.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="center-loading">Loading complaint...</div>;
  if (!complaint) return null;

  return (
    <div className="page">
      <div className="container">
        <Link to="/agent" style={{ fontSize: "0.85rem", color: "var(--slate)" }}>
          &larr; Back to assigned complaints
        </Link>

        <div className="page-header" style={{ marginTop: 12 }}>
          <div>
            <span className="eyebrow">{complaint.trackingNumber}</span>
            <h1>{complaint.title}</h1>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
          </div>
        </div>

        <div className="grid-2">
          <div>
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ marginBottom: 12 }}>Description</h3>
              <p style={{ color: "var(--slate)" }}>{complaint.description}</p>
              {complaint.attachment && (
                <a href={complaint.attachment} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm" style={{ marginTop: 16 }}>
                  View attachment
                </a>
              )}
            </div>

            <h3 style={{ marginBottom: 12 }}>Conversation with the citizen</h3>
            <ChatWindow complaintId={complaint._id} />
          </div>

          <div>
            <div className="card" style={{ marginBottom: 20 }}>
              <h3 style={{ marginBottom: 14 }}>Citizen details</h3>
              <div className="kv">
                <span className="k">Name</span>
                <span className="v">{complaint.user?.name}</span>
              </div>
              <div className="kv">
                <span className="k">Email</span>
                <span className="v">{complaint.user?.email}</span>
              </div>
              <div className="kv">
                <span className="k">Phone</span>
                <span className="v">{complaint.user?.phone || "—"}</span>
              </div>
              <div className="kv">
                <span className="k">Address</span>
                <span className="v">{complaint.user?.address || "—"}</span>
              </div>
            </div>

            <div className="card">
              <h3 style={{ marginBottom: 14 }}>Update status</h3>
              {message && <div className="alert alert-ok">{message}</div>}
              <form onSubmit={handleUpdate}>
                <div className="field">
                  <label htmlFor="status">Status</label>
                  <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="notes">Resolution / action notes</label>
                  <textarea
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="What was done, and what's next"
                  />
                </div>
                <button className="btn btn-primary btn-block" type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save update"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentComplaintDetail;

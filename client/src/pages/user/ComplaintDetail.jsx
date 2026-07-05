import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api/axios";
import StatusBadge from "../../components/StatusBadge";
import PriorityBadge from "../../components/PriorityBadge";
import ChatWindow from "../../components/ChatWindow";

const ComplaintDetail = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(`/complaints/${id}`);
      setComplaint(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load this complaint.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm("Cancel this complaint? This cannot be undone.")) return;
    setCancelling(true);
    try {
      await api.put(`/complaints/${id}/cancel`);
      load();
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="center-loading">Loading complaint...</div>;
  if (error) return <div className="page container"><div className="alert alert-danger">{error}</div></div>;
  if (!complaint) return null;

  const canCancel = !["Resolved", "Rejected"].includes(complaint.status);

  return (
    <div className="page">
      <div className="container">
        <Link to="/dashboard" style={{ fontSize: "0.85rem", color: "var(--slate)" }}>
          &larr; Back to dashboard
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
                <a
                  href={complaint.attachment}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: 16 }}
                >
                  View attachment
                </a>
              )}
            </div>

            <h3 style={{ marginBottom: 12 }}>Conversation with the assigned officer</h3>
            {complaint.assignedAgent ? (
              <ChatWindow complaintId={complaint._id} />
            ) : (
              <div className="empty">An officer hasn't been assigned yet. Chat will open once one is.</div>
            )}
          </div>

          <div className="card">
            <h3 style={{ marginBottom: 14 }}>Details</h3>
            <div className="kv">
              <span className="k">Category</span>
              <span className="v">{complaint.category}</span>
            </div>
            <div className="kv">
              <span className="k">Filed on</span>
              <span className="v">{new Date(complaint.createdAt).toLocaleString()}</span>
            </div>
            <div className="kv">
              <span className="k">Assigned officer</span>
              <span className="v">{complaint.assignedAgent ? complaint.assignedAgent.name : "Not yet assigned"}</span>
            </div>
            {complaint.resolutionNotes && (
              <div className="kv">
                <span className="k">Resolution notes</span>
                <span className="v">{complaint.resolutionNotes}</span>
              </div>
            )}

            {canCancel && (
              <button className="btn btn-danger btn-block" style={{ marginTop: 18 }} onClick={handleCancel} disabled={cancelling}>
                {cancelling ? "Cancelling..." : "Cancel this complaint"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail;

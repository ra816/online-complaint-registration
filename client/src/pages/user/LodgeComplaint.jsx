import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";

const categories = ["Municipal Corporation", "Electricity", "Police", "Water Supply", "Sanitation"];

const LodgeComplaint = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    category: categories[0],
    title: "",
    description: "",
    priority: "Medium",
  });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => data.append(key, value));
      if (file) data.append("attachment", file);

      const res = await api.post("/complaints", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/dashboard/complaints/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit complaint. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 640 }}>
        <span className="eyebrow">New complaint</span>
        <h1 style={{ marginBottom: 24 }}>Lodge a complaint</h1>

        <div className="card">
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="category">Department / category</label>
              <select id="category" name="category" value={form.category} onChange={handleChange}>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="title">Title</label>
              <input
                id="title"
                name="title"
                required
                placeholder="e.g. Water leakage on Main Street"
                value={form.title}
                onChange={handleChange}
              />
            </div>

            <div className="field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                required
                placeholder="Describe the issue in detail: what happened, where, and since when."
                value={form.description}
                onChange={handleChange}
              />
            </div>

            <div className="field">
              <label htmlFor="priority">Urgency</label>
              <select id="priority" name="priority" value={form.priority} onChange={handleChange}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="attachment">Attach a photo or document (optional)</label>
              <input
                id="attachment"
                name="attachment"
                type="file"
                accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files[0])}
              />
              <span className="field-hint">Images, PDF, or Word docs up to 5MB.</span>
            </div>

            <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit complaint"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LodgeComplaint;

import React, { useState, useEffect } from "react";
import API from "../services/api";

function StudentDashboard() {
  const [reason, setReason] = useState("");
  const [leaveDate, setLeaveDate] = useState("");
  const [file, setFile] = useState(null);
  const [myLeaves, setMyLeaves] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchMyLeaves();
  }, []);

  const fetchMyLeaves = async () => {
    try {
      const res = await API.get("/leave/myrequests");
      setMyLeaves(res.data);
    } catch (err) {
      console.error("Error fetching my requests:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("reason", reason);
    formData.append("leaveDate", leaveDate);
    if (file) formData.append("proofFile", file);

    try {
      await API.post("/leave/apply", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Leave request submitted successfully!");
      setReason("");
      setLeaveDate("");
      setFile(null);
      fetchMyLeaves();
    } catch (err) {
      alert("Error: " + (err.response?.data?.message || "Submission failed"));
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Approved":  return "blueprint-status status-approved";
      case "Rejected":  return "blueprint-status status-rejected";
      case "Forwarded": return "blueprint-status status-forwarded";
      default:          return "blueprint-status status-pending";
    }
  };

  return (
    <div style={{ display: "flex", gap: "30px", flexWrap: "wrap", alignItems: "flex-start" }}>

      {/* LEFT COLUMN: Apply Leave Form */}
      <div className="blueprint-card" style={{ flex: "1", minWidth: "280px" }}>
        <h3 style={{ padding: "20px 20px 0 20px", color: "var(--primary-blue)", fontSize: "1.1rem", fontWeight: "700", margin: 0, marginBottom: "5px" }}>
          📝 Apply for Leave
        </h3>
        <p style={{ padding: "0 20px", color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "15px" }}>
          Submit a new leave request below
        </p>
        <form onSubmit={handleSubmit} className="blueprint-form-group">

          <label className="blueprint-label">Reason for Leave</label>
          <input
            type="text"
            className="blueprint-input"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Medical emergency"
            required
          />

          <label className="blueprint-label">Leave Date</label>
          <input
            type="date"
            className="blueprint-input"
            value={leaveDate}
            onChange={(e) => setLeaveDate(e.target.value)}
            required
          />

          <label className="blueprint-label">
            Proof / Attachment{" "}
            <span style={{ color: "var(--text-secondary)", fontWeight: 400 }}>(optional)</span>
          </label>
          <input
            type="file"
            className="blueprint-input"
            onChange={(e) => setFile(e.target.files[0])}
            style={{ border: "1px dashed #CBD5E1", cursor: "pointer" }}
          />

          <button
            type="submit"
            className="blueprint-btn"
            style={{ width: "100%", marginTop: "5px", opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Leave Request"}
          </button>
        </form>
      </div>

      {/* RIGHT COLUMN: Tracking Table */}
      <div className="blueprint-card" style={{ flex: "2", minWidth: "400px", padding: "20px" }}>
        <h3 style={{ color: "var(--primary-blue)", fontSize: "1.1rem", marginTop: 0, marginBottom: "5px", fontWeight: 700 }}>
          📋 My Leave Requests
        </h3>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "18px" }}>
          Track the status of all your submitted requests
        </p>

        <div className="blueprint-table-container">
          <table className="blueprint-table">
            <thead>
              <tr>
                <th>Reason</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {myLeaves.map((leave) => (
                <tr key={leave._id}>
                  <td>
                    <strong>{leave.reason}</strong>
                    {leave.hodComment && leave.hodComment !== "No comment" && (
                      <div style={{ marginTop: "6px", fontSize: "0.82rem", fontStyle: "italic", color: "#666", background: "#f8fafc", padding: "4px 8px", borderRadius: "4px", borderLeft: "3px solid #cbd5e1" }}>
                        💬 HOD Note: {leave.hodComment}
                      </div>
                    )}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {new Date(leave.leaveDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                  <td>
                    <span className={getStatusClass(leave.status)}>
                      {leave.status}
                    </span>
                  </td>
                </tr>
              ))}
              {myLeaves.length === 0 && (
                <tr>
                  <td colSpan="3" style={{ textAlign: "center", color: "#999", padding: "30px" }}>
                    No leave requests yet. Apply for one! ☝️
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {myLeaves.some(l => l.status === "Approved") && (
          <div className="blueprint-alert-success" style={{ marginTop: "20px" }}>
            <span style={{ backgroundColor: "#10B981", color: "white", padding: "2px 8px", borderRadius: "50%", fontWeight: "bold" }}>✓</span>
            Your leave request has been approved by the HOD.
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;
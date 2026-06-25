import React, { useState, useEffect } from "react";
import API from "../services/api";

function HODDashboard() {
  const [leaves, setLeaves] = useState([]);
  // Per-row comment stored as an object keyed by leave._id
  const [comments, setComments] = useState({});

  useEffect(() => {
    fetchHODLeaves();
  }, []);

  const fetchHODLeaves = async () => {
    try {
      const res = await API.get("/leave/hod-pending");
      setLeaves(res.data);
    } catch (err) {
      console.error("Error fetching HOD leaves:", err);
    }
  };

  const handleCommentChange = (id, value) => {
    setComments((prev) => ({ ...prev, [id]: value }));
  };

  const handleFinalDecision = async (id, status) => {
    try {
      await API.put(`/hod/status/${id}`, {
        status: status,
        hodComment: comments[id] || ""
      });
      alert(`Leave ${status} successfully! Email sent to student.`);
      setComments((prev) => { const c = { ...prev }; delete c[id]; return c; });
      setLeaves(leaves.filter(l => l._id !== id));
    } catch (err) {
      alert("Error finalizing leave decision");
      console.error(err);
    }
  };

  return (
    <div>
      <h3 className="blueprint-title">🏛️ HOD Dashboard</h3>

      <div className="blueprint-card">
        <div style={{ padding: "20px 20px 0 20px", marginBottom: "5px" }}>
          <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>⏳ Forwarded Leave Requests</h4>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "5px" }}>
            These requests have been reviewed and forwarded by the Class Teacher
          </p>
        </div>
        <div className="blueprint-table-container">
          <table className="blueprint-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Reason &amp; Date</th>
                <th>Attachment &amp; Comment</th>
              </tr>
            </thead>
            <tbody>
              {leaves.map((leave) => (
                <tr key={leave._id}>
                  <td>
                    <strong>{leave.studentId?.name}</strong><br />
                    <span style={{ fontSize: "0.82rem", color: "#94a3b8" }}>{leave.studentId?.email}</span><br />
                    <span style={{ fontSize: "0.82rem", color: "#64748b" }}>{leave.studentId?.rollNumber}</span>
                  </td>
                  <td>
                    <div style={{ marginBottom: "5px" }}>{leave.reason}</div>
                    <div style={{ color: "#64748b", fontSize: "0.82rem" }}>
                      📅 {new Date(leave.leaveDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </div>
                  </td>
                  <td>
                    {leave.proofFile && (
                      <a
                        href={`http://localhost:5050/${leave.proofFile}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: "block", marginBottom: "12px", fontSize: "0.9rem", color: "var(--secondary-blue)", textDecoration: "none" }}
                      >
                        📄 View Document
                      </a>
                    )}

                    <div style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: "5px" }}>HOD Comment</div>
                    <textarea
                      className="blueprint-input"
                      placeholder="Add a comment (optional)..."
                      style={{ minHeight: "60px", marginBottom: "12px", resize: "vertical" }}
                      value={comments[leave._id] || ""}
                      onChange={(e) => handleCommentChange(leave._id, e.target.value)}
                    />

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        className="blueprint-btn blueprint-btn-approve blueprint-btn-sm"
                        onClick={() => handleFinalDecision(leave._id, "Approved")}
                      >
                        ✅ Approve
                      </button>
                      <button
                        className="blueprint-btn blueprint-btn-reject blueprint-btn-sm"
                        onClick={() => handleFinalDecision(leave._id, "Rejected")}
                      >
                        ❌ Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {leaves.length === 0 && (
                <tr>
                  <td colSpan="3" style={{ textAlign: "center", fontStyle: "italic", color: "#999", padding: "30px" }}>
                    🎉 No pending leave requests forwarded by teachers.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default HODDashboard;
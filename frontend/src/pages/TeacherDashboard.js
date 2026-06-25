import React, { useEffect, useState } from "react";
import API from "../services/api";

function TeacherDashboard() {
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [approvedLeaves, setApprovedLeaves] = useState([]);
  const [rejectedLeaves, setRejectedLeaves] = useState([]);

  useEffect(() => {
    fetchAllLeaves();
  }, []);

  const fetchAllLeaves = async () => {
    try {
      const [pendingRes, approvedRes, rejectedRes] = await Promise.all([
        API.get("/teacher/view-pending"),
        API.get("/teacher/view-approved"),
        API.get("/teacher/view-rejected"),
      ]);
      setPendingLeaves(pendingRes.data);
      setApprovedLeaves(approvedRes.data);
      setRejectedLeaves(rejectedRes.data);
    } catch (err) {
      console.error("Error fetching leaves:", err);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/teacher/update-status/${id}`, { status });
      alert(`Leave ${status} successfully!`);
      fetchAllLeaves();
    } catch (err) {
      alert("Error updating status");
      console.error(err);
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
    <div>
      <h3 className="blueprint-title">📋 Teacher Dashboard</h3>

      {/* PENDING REQUESTS */}
      <div className="blueprint-card" style={{ marginBottom: "30px" }}>
        <div style={{ padding: "20px 20px 0 20px", marginBottom: "5px" }}>
          <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>⏳ Pending Leave Requests</h4>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "5px" }}>
            Review and action student leave applications
          </p>
        </div>
        <div className="blueprint-table-container">
          <table className="blueprint-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Reason &amp; Date</th>
                <th>Attachment</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pendingLeaves.map((leave) => (
                <tr key={leave._id}>
                  <td>
                    <strong>{leave.studentId?.name}</strong><br />
                    <span style={{ fontSize: "0.82rem", color: "#94a3b8" }}>{leave.studentId?.rollNumber}</span>
                  </td>
                  <td>
                    <div style={{ marginBottom: "4px" }}>{leave.reason}</div>
                    <div style={{ color: "#64748b", fontSize: "0.82rem" }}>
                      📅 {new Date(leave.leaveDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </div>
                  </td>
                  <td>
                    {leave.proofFile ? (
                      <a href={`http://localhost:5050/${leave.proofFile}`} target="_blank" rel="noreferrer"
                        style={{ color: "var(--secondary-blue)", fontSize: "0.9rem", textDecoration: "none" }}>
                        📄 View Document
                      </a>
                    ) : (
                      <span style={{ color: "#cbd5e1", fontSize: "0.85rem" }}>None</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <button className="blueprint-btn blueprint-btn-approve blueprint-btn-sm" onClick={() => updateStatus(leave._id, "Forwarded")}>
                        ✅ Forward to HOD
                      </button>
                      <button className="blueprint-btn blueprint-btn-reject blueprint-btn-sm" onClick={() => updateStatus(leave._id, "Rejected")}>
                        ❌ Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {pendingLeaves.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", color: "#999", padding: "30px" }}>
                    🎉 No pending requests. All caught up!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PAST ACTIONS */}
      {(approvedLeaves.length > 0 || rejectedLeaves.length > 0) && (
        <div className="blueprint-card">
          <div style={{ padding: "20px 20px 0 20px", marginBottom: "5px" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>📁 Past Actions (HOD Resolved)</h4>
          </div>
          <div className="blueprint-table-container">
            <table className="blueprint-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Reason</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[...approvedLeaves, ...rejectedLeaves].map((leave) => (
                  <tr key={leave._id}>
                    <td>
                      <strong>{leave.studentId?.name}</strong>
                      {leave.hodComment && leave.hodComment !== "No comment" && (
                        <div style={{ fontSize: "0.8rem", color: "#666", marginTop: "4px", fontStyle: "italic" }}>
                          💬 HOD: {leave.hodComment}
                        </div>
                      )}
                    </td>
                    <td>{leave.reason}</td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {new Date(leave.leaveDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                    <td>
                      <span className={getStatusClass(leave.status)}>{leave.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeacherDashboard;
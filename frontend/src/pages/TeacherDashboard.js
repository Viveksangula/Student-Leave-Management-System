import React, { useEffect, useState } from "react";
import API from "../services/api";

function TeacherDashboard({ user }) {
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [approvedLeaves, setApprovedLeaves] = useState([]);
  const [rejectedLeaves, setRejectedLeaves] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");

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
      alert("Error: " + (err.response?.data?.message || "Failed to update status"));
      console.error(err);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "Approved": return "blueprint-status status-approved";
      case "Rejected": return "blueprint-status status-rejected";
      case "Forwarded": return "blueprint-status status-forwarded";
      default: return "blueprint-status status-pending";
    }
  };

  const assignedInfo = user?.assignedSections?.length > 0
    ? user.assignedSections.join(", ")
    : (user?.section || "All Sections");

  const renderHistoryTable = (list, emptyMessage) => (
    <div className="blueprint-table-container">
      <table className="blueprint-table">
        <thead>
          <tr>
            <th>Student Info</th>
            <th>Academic Class</th>
            <th>Reason &amp; Date</th>
            <th>Attachment</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {list.map((leave) => (
            <tr key={leave._id}>
              <td>
                <strong>{leave.studentId?.name || "Student"}</strong><br />
                <span style={{ fontSize: "0.82rem", color: "#64748b" }}>Roll: {leave.studentId?.rollNumber || "N/A"}</span><br />
                <span style={{ fontSize: "0.82rem", color: "#94a3b8" }}>{leave.studentId?.email}</span>
              </td>
              <td>
                <div>Dept: <strong>{leave.studentId?.department}</strong></div>
                <div style={{ fontSize: "0.82rem", color: "#64748b" }}>
                  Year {leave.studentId?.year} | Sec: {leave.studentId?.section}
                </div>
              </td>
              <td>
                <div style={{ marginBottom: "4px" }}>{leave.reason}</div>
                <div style={{ color: "#64748b", fontSize: "0.82rem" }}>
                  📅 {new Date(leave.leaveDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                </div>
                {leave.hodComment && leave.hodComment !== "No comment" && (
                  <div style={{ fontSize: "0.8rem", color: "#666", marginTop: "4px", fontStyle: "italic", background: "#f8fafc", padding: "4px 8px", borderRadius: "4px" }}>
                    💬 HOD Note: {leave.hodComment}
                  </div>
                )}
              </td>
              <td>
                {leave.proofFile ? (
                  <a href={`http://localhost:5050/${leave.proofFile}`} target="_blank" rel="noreferrer"
                    style={{ color: "var(--secondary-blue)", fontSize: "0.9rem", textDecoration: "none", fontWeight: 600 }}>
                    📄 View
                  </a>
                ) : (
                  <span style={{ color: "#cbd5e1", fontSize: "0.85rem" }}>None</span>
                )}
              </td>
              <td>
                <span className={getStatusClass(leave.status)}>{leave.status}</span>
              </td>
            </tr>
          ))}
          {list.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: "center", color: "#999", padding: "30px" }}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div>
      {/* TOP: Teacher Profile, Department & Assigned Sections Banner */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "15px", marginBottom: "25px" }}>
        {/* Teacher Profile */}
        <div className="blueprint-card" style={{ padding: "16px" }}>
          <div style={{ color: "var(--primary-blue)", fontWeight: 700, fontSize: "0.95rem", marginBottom: "6px" }}>
            👩‍🏫 Teacher Profile
          </div>
          <div style={{ fontSize: "1.05rem", fontWeight: 600 }}>{user?.name || "Teacher"}</div>
          <div style={{ fontSize: "0.82rem", color: "#64748B" }}>{user?.email}</div>
          <div style={{ fontSize: "0.82rem", color: "#64748B", marginTop: "3px" }}>
            Emp ID: <strong>{user?.employeeId || "N/A"}</strong>
          </div>
        </div>

        {/* Department */}
        <div className="blueprint-card" style={{ padding: "16px" }}>
          <div style={{ color: "var(--primary-blue)", fontWeight: 700, fontSize: "0.95rem", marginBottom: "6px" }}>
            🏛️ Department
          </div>
          <div style={{ fontSize: "1.05rem", fontWeight: 600 }}>{user?.department || "CSE"}</div>
          <div style={{ fontSize: "0.82rem", color: "#64748B", marginTop: "3px" }}>
            Academic Department
          </div>
        </div>

        {/* Assigned Sections */}
        <div className="blueprint-card" style={{ padding: "16px" }}>
          <div style={{ color: "var(--primary-blue)", fontWeight: 700, fontSize: "0.95rem", marginBottom: "6px" }}>
            🏫 Assigned Sections
          </div>
          <div style={{ fontSize: "1.05rem", fontWeight: 600, color: "var(--secondary-blue)" }}>
            {assignedInfo}
          </div>
          <div style={{ fontSize: "0.82rem", color: "#10B981", marginTop: "3px" }}>
            ● Active Class Teacher Scope
          </div>
        </div>

        {/* Status Metrics */}
        <div className="blueprint-card" style={{ padding: "16px", textAlign: "center" }}>
          <div style={{ color: "#64748B", fontSize: "0.85rem", fontWeight: 600 }}>Pending Review</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#F59E0B", marginTop: "2px" }}>
            {pendingLeaves.length}
          </div>
        </div>

        <div className="blueprint-card" style={{ padding: "16px", textAlign: "center" }}>
          <div style={{ color: "#64748B", fontSize: "0.85rem", fontWeight: 600 }}>Approved / Rejected</div>
          <div style={{ fontSize: "1.4rem", fontWeight: 700, marginTop: "6px" }}>
            <span style={{ color: "#10B981" }}>{approvedLeaves.length}</span>
            <span style={{ color: "#CBD5E1", margin: "0 6px" }}>/</span>
            <span style={{ color: "#EF4444" }}>{rejectedLeaves.length}</span>
          </div>
          <div style={{ fontSize: "0.75rem", color: "#94A3B8" }}>Appr / Rej</div>
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
        <button
          className="blueprint-btn"
          style={{ backgroundColor: activeTab === "pending" ? "var(--primary-blue)" : "#94a3b8" }}
          onClick={() => setActiveTab("pending")}
        >
          ⏳ Pending Requests ({pendingLeaves.length})
        </button>
        <button
          className="blueprint-btn"
          style={{ backgroundColor: activeTab === "approved" ? "var(--primary-blue)" : "#94a3b8" }}
          onClick={() => setActiveTab("approved")}
        >
          ✅ Approved Requests ({approvedLeaves.length})
        </button>
        <button
          className="blueprint-btn"
          style={{ backgroundColor: activeTab === "rejected" ? "var(--primary-blue)" : "#94a3b8" }}
          onClick={() => setActiveTab("rejected")}
        >
          ❌ Rejected Requests ({rejectedLeaves.length})
        </button>
      </div>

      {/* TAB CONTENT */}
      {activeTab === "pending" && (
        <div className="blueprint-card">
          <div style={{ padding: "20px 20px 0 20px", marginBottom: "5px" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>⏳ Pending Requests for Review</h4>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "5px" }}>
              Leave requests submitted by students in your assigned section(s): <strong>{assignedInfo}</strong>
            </p>
          </div>
          <div className="blueprint-table-container">
            <table className="blueprint-table">
              <thead>
                <tr>
                  <th>Student Info</th>
                  <th>Academic Class</th>
                  <th>Reason &amp; Date</th>
                  <th>Attachment</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingLeaves.map((leave) => (
                  <tr key={leave._id}>
                    <td>
                      <strong>{leave.studentId?.name || "Student"}</strong><br />
                      <span style={{ fontSize: "0.82rem", color: "#64748b" }}>Roll: {leave.studentId?.rollNumber || "N/A"}</span><br />
                      <span style={{ fontSize: "0.82rem", color: "#94a3b8" }}>{leave.studentId?.email}</span>
                    </td>
                    <td>
                      <div>Dept: <strong>{leave.studentId?.department}</strong></div>
                      <div style={{ fontSize: "0.82rem", color: "#64748b" }}>
                        Year {leave.studentId?.year} | Sec: {leave.studentId?.section}
                      </div>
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
                          style={{ color: "var(--secondary-blue)", fontSize: "0.9rem", textDecoration: "none", fontWeight: 600 }}>
                          📄 View Document
                        </a>
                      ) : (
                        <span style={{ color: "#cbd5e1", fontSize: "0.85rem" }}>None</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button className="blueprint-btn blueprint-btn-approve blueprint-btn-sm" onClick={() => updateStatus(leave._id, "Forwarded")}>
                          ✅ Approve &amp; Forward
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
                    <td colSpan="5" style={{ textAlign: "center", color: "#999", padding: "30px" }}>
                      🎉 No pending leave requests for your assigned section(s). All caught up!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "approved" && (
        <div className="blueprint-card">
          <div style={{ padding: "20px 20px 0 20px", marginBottom: "5px" }}>
            <h4 style={{ margin: 0, color: "#10B981" }}>✅ Approved Requests</h4>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "5px" }}>
              Leave applications from your section(s) that were approved
            </p>
          </div>
          {renderHistoryTable(approvedLeaves, "No approved leave requests yet.")}
        </div>
      )}

      {activeTab === "rejected" && (
        <div className="blueprint-card">
          <div style={{ padding: "20px 20px 0 20px", marginBottom: "5px" }}>
            <h4 style={{ margin: 0, color: "#EF4444" }}>❌ Rejected Requests</h4>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "5px" }}>
              Leave applications from your section(s) that were rejected
            </p>
          </div>
          {renderHistoryTable(rejectedLeaves, "No rejected leave requests.")}
        </div>
      )}
    </div>
  );
}

export default TeacherDashboard;
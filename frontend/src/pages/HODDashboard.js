import React, { useState, useEffect } from "react";
import API from "../services/api";

function HODDashboard({ user }) {
  const [pendingLeaves, setPendingLeaves] = useState([]);
  const [allLeaves, setAllLeaves] = useState([]);
  const [comments, setComments] = useState({});
  const [activeTab, setActiveTab] = useState("pending");

  useEffect(() => {
    fetchHODLeaves();
  }, []);

  const fetchHODLeaves = async () => {
    try {
      const [pendingRes, allRes] = await Promise.all([
        API.get("/leave/hod-pending"),
        API.get("/hod/all-leaves"),
      ]);
      setPendingLeaves(pendingRes.data);
      setAllLeaves(allRes.data);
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
      alert(`Leave ${status} successfully! Notification sent to student.`);
      setComments((prev) => { const c = { ...prev }; delete c[id]; return c; });
      fetchHODLeaves();
    } catch (err) {
      alert("Error: " + (err.response?.data?.message || "Failed to finalize leave decision"));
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

  const approvedLeaves = allLeaves.filter(l => l.status === "Approved");
  const rejectedLeaves = allLeaves.filter(l => l.status === "Rejected");

  const renderHistoryTable = (list, emptyMessage) => (
    <div className="blueprint-table-container">
      <table className="blueprint-table">
        <thead>
          <tr>
            <th>Student Info</th>
            <th>Section</th>
            <th>Reason &amp; Date</th>
            <th>Status</th>
            <th>HOD Remark</th>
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
              <td>Year {leave.studentId?.year} ({leave.studentId?.section})</td>
              <td>
                <div><strong>{leave.reason}</strong></div>
                <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "3px" }}>
                  📅 {new Date(leave.leaveDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                </div>
              </td>
              <td>
                <span className={getStatusClass(leave.status)}>{leave.status}</span>
              </td>
              <td>{leave.hodComment || "-"}</td>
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
      {/* TOP: HOD Profile, Department & Status Summary Banner */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "15px", marginBottom: "25px" }}>
        {/* HOD Profile */}
        <div className="blueprint-card" style={{ padding: "16px" }}>
          <div style={{ color: "var(--primary-blue)", fontWeight: 700, fontSize: "0.95rem", marginBottom: "6px" }}>
            🏛️ HOD Profile
          </div>
          <div style={{ fontSize: "1.05rem", fontWeight: 600 }}>{user?.name || "Department HOD"}</div>
          <div style={{ fontSize: "0.82rem", color: "#64748B" }}>{user?.email}</div>
          <div style={{ fontSize: "0.82rem", color: "#64748B", marginTop: "3px" }}>
            Emp ID: <strong>{user?.employeeId || "N/A"}</strong>
          </div>
        </div>

        {/* Department Scope */}
        <div className="blueprint-card" style={{ padding: "16px" }}>
          <div style={{ color: "var(--primary-blue)", fontWeight: 700, fontSize: "0.95rem", marginBottom: "6px" }}>
            🏢 Department
          </div>
          <div style={{ fontSize: "1.05rem", fontWeight: 600 }}>{user?.department || "CSE"}</div>
          <div style={{ fontSize: "0.82rem", color: "#10B981", marginTop: "3px" }}>
            ● Head of Department Jurisdiction
          </div>
        </div>

        {/* Pending Metric */}
        <div className="blueprint-card" style={{ padding: "16px", textAlign: "center" }}>
          <div style={{ color: "#64748B", fontSize: "0.85rem", fontWeight: 600 }}>Pending Decision</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#F59E0B", marginTop: "2px" }}>
            {pendingLeaves.length}
          </div>
        </div>

        {/* Approved Metric */}
        <div className="blueprint-card" style={{ padding: "16px", textAlign: "center" }}>
          <div style={{ color: "#64748B", fontSize: "0.85rem", fontWeight: 600 }}>Approved Leaves</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#10B981", marginTop: "2px" }}>
            {approvedLeaves.length}
          </div>
        </div>

        {/* Rejected Metric */}
        <div className="blueprint-card" style={{ padding: "16px", textAlign: "center" }}>
          <div style={{ color: "#64748B", fontSize: "0.85rem", fontWeight: 600 }}>Rejected Leaves</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "#EF4444", marginTop: "2px" }}>
            {rejectedLeaves.length}
          </div>
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
        <h3 className="blueprint-title" style={{ margin: 0 }}>📋 Leave Approval Dashboard</h3>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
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
          <button
            className="blueprint-btn"
            style={{ backgroundColor: activeTab === "all" ? "var(--primary-blue)" : "#94a3b8" }}
            onClick={() => setActiveTab("all")}
          >
            📁 All Department Logs ({allLeaves.length})
          </button>
        </div>
      </div>

      {activeTab === "pending" && (
        <div className="blueprint-card">
          <div style={{ padding: "20px 20px 0 20px", marginBottom: "5px" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>⏳ Pending Requests Forwarded by Teachers</h4>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "5px" }}>
              Leave applications forwarded by class teachers in your department ({user?.department || "CSE"})
            </p>
          </div>
          <div className="blueprint-table-container">
            <table className="blueprint-table">
              <thead>
                <tr>
                  <th>Student Info</th>
                  <th>Class / Section</th>
                  <th>Reason &amp; Date</th>
                  <th>Attachment &amp; Decision</th>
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
                          style={{ display: "block", marginBottom: "8px", fontSize: "0.9rem", color: "var(--secondary-blue)", textDecoration: "none", fontWeight: 600 }}
                        >
                          📄 View Document
                        </a>
                      )}

                      <textarea
                        className="blueprint-input"
                        placeholder="Add HOD remark (optional)..."
                        style={{ minHeight: "50px", marginBottom: "10px", resize: "vertical", fontSize: "0.85rem" }}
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
                {pendingLeaves.length === 0 && (
                  <tr>
                    <td colSpan="4" style={{ textAlign: "center", fontStyle: "italic", color: "#999", padding: "30px" }}>
                      🎉 No pending leave requests forwarded by teachers in your department. All caught up!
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
            <h4 style={{ margin: 0, color: "#10B981" }}>✅ Department Approved Requests</h4>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "5px" }}>
              Leave applications approved for students in {user?.department || "CSE"}
            </p>
          </div>
          {renderHistoryTable(approvedLeaves, "No approved leaves found.")}
        </div>
      )}

      {activeTab === "rejected" && (
        <div className="blueprint-card">
          <div style={{ padding: "20px 20px 0 20px", marginBottom: "5px" }}>
            <h4 style={{ margin: 0, color: "#EF4444" }}>❌ Department Rejected Requests</h4>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginTop: "5px" }}>
              Leave applications rejected for students in {user?.department || "CSE"}
            </p>
          </div>
          {renderHistoryTable(rejectedLeaves, "No rejected leaves found.")}
        </div>
      )}

      {activeTab === "all" && (
        <div className="blueprint-card">
          <div style={{ padding: "20px" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>📁 All Department Leave Logs</h4>
          </div>
          {renderHistoryTable(allLeaves, "No department leave logs found.")}
        </div>
      )}
    </div>
  );
}

export default HODDashboard;
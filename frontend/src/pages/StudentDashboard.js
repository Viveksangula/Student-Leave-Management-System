import React, { useState, useEffect } from "react";
import API from "../services/api";

function StudentDashboard({ user }) {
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
      const res = await API.get("/leaves/my-leaves");
      setMyLeaves(res.data);
    } catch (err) {
      console.warn("Fallback to /leave/myrequests...", err.message);
      try {
        const fallbackRes = await API.get("/leave/myrequests");
        setMyLeaves(fallbackRes.data);
      } catch (fallbackErr) {
        console.error("Error fetching my requests:", fallbackErr);
      }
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
    <div>
      {/* TOP: Profile & Leave Status Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "15px", marginBottom: "25px" }}>
        {/* My Profile */}
        <div className="blueprint-card" style={{ padding: "16px" }}>
          <div style={{ color: "var(--primary-blue)", fontWeight: 700, fontSize: "0.95rem", marginBottom: "6px" }}>
            👤 My Profile
          </div>
          <div style={{ fontSize: "1.05rem", fontWeight: 600 }}>{user?.name || "Student"}</div>
          <div style={{ fontSize: "0.82rem", color: "#64748B" }}>{user?.email}</div>
          <div style={{ fontSize: "0.82rem", color: "#64748B", marginTop: "3px" }}>
            Roll: <strong>{user?.rollNumber || "N/A"}</strong>
          </div>
        </div>

        {/* My Department */}
        <div className="blueprint-card" style={{ padding: "16px" }}>
          <div style={{ color: "var(--primary-blue)", fontWeight: 700, fontSize: "0.95rem", marginBottom: "6px" }}>
            🏛️ My Department
          </div>
          <div style={{ fontSize: "1.05rem", fontWeight: 600 }}>{user?.department || "CSE"}</div>
          <div style={{ fontSize: "0.82rem", color: "#64748B", marginTop: "3px" }}>
            Automated routing to HOD
          </div>
        </div>

        {/* My Section */}
        <div className="blueprint-card" style={{ padding: "16px" }}>
          <div style={{ color: "var(--primary-blue)", fontWeight: 700, fontSize: "0.95rem", marginBottom: "6px" }}>
            🏫 My Section
          </div>
          <div style={{ fontSize: "1.05rem", fontWeight: 600 }}>{user?.section || "CSE-A"}</div>
          <div style={{ fontSize: "0.82rem", color: "#64748B", marginTop: "3px" }}>
            Year: <strong>{user?.year ? `Year ${user.year}` : "4th Year"}</strong>
          </div>
        </div>

        {/* Leave Status Metrics */}
        <div className="blueprint-card" style={{ padding: "16px", textAlign: "center" }}>
          <div style={{ color: "#64748B", fontSize: "0.85rem", fontWeight: 600 }}>Total Applied</div>
          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--primary-blue)", marginTop: "2px" }}>
            {myLeaves.length}
          </div>
        </div>

        <div className="blueprint-card" style={{ padding: "16px", textAlign: "center" }}>
          <div style={{ color: "#64748B", fontSize: "0.85rem", fontWeight: 600 }}>Approved / Pending / Rejected</div>
          <div style={{ fontSize: "1.2rem", fontWeight: 700, marginTop: "6px" }}>
            <span style={{ color: "#10B981" }}>{myLeaves.filter(l => l.status === "Approved").length}</span>
            <span style={{ color: "#CBD5E1", margin: "0 6px" }}>/</span>
            <span style={{ color: "#F59E0B" }}>{myLeaves.filter(l => ["Pending", "Forwarded"].includes(l.status)).length}</span>
            <span style={{ color: "#CBD5E1", margin: "0 6px" }}>/</span>
            <span style={{ color: "#EF4444" }}>{myLeaves.filter(l => l.status === "Rejected").length}</span>
          </div>
          <div style={{ fontSize: "0.75rem", color: "#94A3B8" }}>Appr / Pend / Rej</div>
        </div>
      </div>

      <div style={{ display: "flex", gap: "30px", flexWrap: "wrap", alignItems: "flex-start" }}>

      {/* LEFT COLUMN: Apply Leave Form */}
      <div className="blueprint-card" style={{ flex: "1", minWidth: "280px" }}>
        <h3 style={{ padding: "20px 20px 0 20px", color: "var(--primary-blue)", fontSize: "1.1rem", fontWeight: "700", margin: 0, marginBottom: "5px" }}>
          📝 Apply for Leave
        </h3>
        <p style={{ padding: "0 20px", color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "15px" }}>
          Automatic routing to Class Teacher &amp; Department HOD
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

      {/* RIGHT COLUMN: Tracking Table with 6 Exact Columns */}
      <div className="blueprint-card" style={{ flex: "2.5", minWidth: "550px", padding: "20px" }}>
        <h3 style={{ color: "var(--primary-blue)", fontSize: "1.1rem", marginTop: 0, marginBottom: "5px", fontWeight: 700 }}>
          📋 My Leave Requests
        </h3>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "18px" }}>
          Track the status of your applications across Teacher and HOD approvals
        </p>

        <div className="blueprint-table-container">
          <table className="blueprint-table">
            <thead>
              <tr>
                <th>Leave Date</th>
                <th>Reason</th>
                <th>Proof</th>
                <th>Class Teacher Status</th>
                <th>HOD Status</th>
                <th>Overall Status</th>
              </tr>
            </thead>
            <tbody>
              {myLeaves.map((leave) => {
                const teacherStat = leave.teacherStatus || (leave.status === "Forwarded" || leave.status === "Approved" ? "Approved" : (leave.status === "Rejected" && !leave.hodComment ? "Rejected" : "Pending"));
                const hodStat = leave.hodStatus || (["Approved", "Rejected"].includes(leave.status) ? leave.status : "Pending");

                return (
                  <tr key={leave._id}>
                    {/* 1. Leave Date */}
                    <td style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                      📅 {new Date(leave.leaveDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>

                    {/* 2. Reason */}
                    <td>
                      <div><strong>{leave.reason}</strong></div>
                      {leave.hodComment && leave.hodComment !== "No comment" && (
                        <div style={{ marginTop: "6px", fontSize: "0.8rem", fontStyle: "italic", color: "#475569", background: "#f1f5f9", padding: "4px 8px", borderRadius: "4px", borderLeft: "3px solid var(--secondary-blue)" }}>
                          💬 HOD Note: {leave.hodComment}
                        </div>
                      )}
                    </td>

                    {/* 3. Proof */}
                    <td style={{ whiteSpace: "nowrap" }}>
                      {leave.proofFile ? (
                        <a
                          href={`http://localhost:5050/${leave.proofFile}`}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: "var(--secondary-blue)", textDecoration: "none", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: "4px" }}
                        >
                          📄 View
                        </a>
                      ) : (
                        <span style={{ color: "#94a3b8", fontSize: "0.85rem" }}>None</span>
                      )}
                    </td>

                    {/* 4. Class Teacher Status */}
                    <td>
                      <span className={getStatusClass(teacherStat)}>
                        {teacherStat}
                      </span>
                    </td>

                    {/* 5. HOD Status */}
                    <td>
                      {teacherStat === "Rejected" ? (
                        <span style={{ color: "#94a3b8", fontSize: "0.85rem", fontStyle: "italic" }}>
                          — (Not Required)
                        </span>
                      ) : (
                        <span className={getStatusClass(hodStat)}>
                          {hodStat}
                        </span>
                      )}
                    </td>

                    {/* 6. Overall Status */}
                    <td>
                      <span className={getStatusClass(leave.status)}>
                        {leave.status}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {myLeaves.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", color: "#999", padding: "30px" }}>
                    No leave requests found. Submit a request using the form! ☝️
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
  </div>
  );
}

export default StudentDashboard;
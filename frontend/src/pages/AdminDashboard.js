import React, { useState, useEffect } from "react";
import API from "../services/api";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [sections, setSections] = useState([]);
  const [activeTab, setActiveTab] = useState("stats");
  const [loading, setLoading] = useState(true);

  // Form modals state
  const [showUserModal, setShowUserModal] = useState(false);
  const [userFormData, setUserFormData] = useState({
    name: "", email: "", password: "password123", role: "STUDENT",
    department: "", year: "", section: "", assignedSections: "", rollNumber: "", employeeId: ""
  });

  const [showDeptModal, setShowDeptModal] = useState(false);
  const [deptFormData, setDeptFormData] = useState({ name: "", code: "", hodId: "" });

  const [showSecModal, setShowSecModal] = useState(false);
  const [secFormData, setSecFormData] = useState({ name: "", departmentId: "", year: "4", classTeacherId: "" });

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, leavesRes, deptsRes, sectionsRes] = await Promise.all([
        API.get("/admin/stats"),
        API.get("/admin/users"),
        API.get("/admin/leaves"),
        API.get("/departments"),
        API.get("/sections"),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setLeaves(leavesRes.data);
      setDepartments(deptsRes.data);
      setSections(sectionsRes.data);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserActive = async (userId) => {
    try {
      const res = await API.put(`/admin/users/${userId}/toggle-active`);
      alert(res.data.message);
      fetchAdminData();
    } catch (err) {
      alert("Error toggling user status");
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await API.post("/admin/users", userFormData);
      alert("User account created successfully!");
      setShowUserModal(false);
      setUserFormData({
        name: "", email: "", password: "password123", role: "STUDENT",
        department: "", year: "", section: "", assignedSections: "", rollNumber: "", employeeId: ""
      });
      fetchAdminData();
    } catch (err) {
      alert("Error: " + (err.response?.data?.message || "Failed to create user"));
    }
  };

  const handleCreateDepartment = async (e) => {
    e.preventDefault();
    try {
      await API.post("/departments", deptFormData);
      alert("Department created successfully!");
      setShowDeptModal(false);
      setDeptFormData({ name: "", code: "", hodId: "" });
      fetchAdminData();
    } catch (err) {
      alert("Error: " + (err.response?.data?.message || "Failed to create department"));
    }
  };

  const handleCreateSection = async (e) => {
    e.preventDefault();
    try {
      await API.post("/sections", secFormData);
      alert("Section created successfully!");
      setShowSecModal(false);
      setSecFormData({ name: "", departmentId: "", year: "4", classTeacherId: "" });
      fetchAdminData();
    } catch (err) {
      alert("Error: " + (err.response?.data?.message || "Failed to create section"));
    }
  };

  const handleAssignHod = async (deptId, hodId) => {
    try {
      await API.put(`/departments/${deptId}/assign-hod`, { hodId });
      alert("HOD assigned successfully!");
      fetchAdminData();
    } catch (err) {
      alert("Error assigning HOD");
    }
  };

  const handleAssignTeacher = async (sectionId, classTeacherId) => {
    try {
      await API.put(`/sections/${sectionId}/assign-teacher`, { classTeacherId });
      alert("Class Teacher assigned successfully!");
      fetchAdminData();
    } catch (err) {
      alert("Error assigning Class Teacher");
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

  const hodUsers = users.filter(u => (u.role || '').toUpperCase() === 'HOD');
  const teacherUsers = users.filter(u => ['TEACHER', 'CLASSTEACHER'].includes((u.role || '').toUpperCase()));
  const studentUsers = users.filter(u => ['STUDENT', 'Student'].includes(u.role));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
        <h3 className="blueprint-title" style={{ margin: 0 }}>🛡️ System Admin Dashboard</h3>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button
            className={`blueprint-btn ${activeTab === "stats" ? "" : "blueprint-btn-sm"}`}
            style={{ backgroundColor: activeTab === "stats" ? "var(--primary-blue)" : "#94a3b8" }}
            onClick={() => setActiveTab("stats")}
          >
            📊 Dashboard
          </button>
          <button
            className={`blueprint-btn ${activeTab === "users" ? "" : "blueprint-btn-sm"}`}
            style={{ backgroundColor: activeTab === "users" ? "var(--primary-blue)" : "#94a3b8" }}
            onClick={() => setActiveTab("users")}
          >
            👥 Users ({users.length})
          </button>
          <button
            className={`blueprint-btn ${activeTab === "departments" ? "" : "blueprint-btn-sm"}`}
            style={{ backgroundColor: activeTab === "departments" ? "var(--primary-blue)" : "#94a3b8" }}
            onClick={() => setActiveTab("departments")}
          >
            🏛️ Departments ({departments.length})
          </button>
          <button
            className={`blueprint-btn ${activeTab === "sections" ? "" : "blueprint-btn-sm"}`}
            style={{ backgroundColor: activeTab === "sections" ? "var(--primary-blue)" : "#94a3b8" }}
            onClick={() => setActiveTab("sections")}
          >
            🏫 Sections ({sections.length})
          </button>
          <button
            className={`blueprint-btn ${activeTab === "teachers" ? "" : "blueprint-btn-sm"}`}
            style={{ backgroundColor: activeTab === "teachers" ? "var(--primary-blue)" : "#94a3b8" }}
            onClick={() => setActiveTab("teachers")}
          >
            👩‍🏫 Teachers ({teacherUsers.length})
          </button>
          <button
            className={`blueprint-btn ${activeTab === "hods" ? "" : "blueprint-btn-sm"}`}
            style={{ backgroundColor: activeTab === "hods" ? "var(--primary-blue)" : "#94a3b8" }}
            onClick={() => setActiveTab("hods")}
          >
            🏛️ HODs ({hodUsers.length})
          </button>
          <button
            className={`blueprint-btn ${activeTab === "students" ? "" : "blueprint-btn-sm"}`}
            style={{ backgroundColor: activeTab === "students" ? "var(--primary-blue)" : "#94a3b8" }}
            onClick={() => setActiveTab("students")}
          >
            🎓 Students ({studentUsers.length})
          </button>
          <button
            className={`blueprint-btn ${activeTab === "assignments" ? "" : "blueprint-btn-sm"}`}
            style={{ backgroundColor: activeTab === "assignments" ? "var(--primary-blue)" : "#94a3b8" }}
            onClick={() => setActiveTab("assignments")}
          >
            🔗 Assignments
          </button>
          <button
            className={`blueprint-btn ${activeTab === "leaves" ? "" : "blueprint-btn-sm"}`}
            style={{ backgroundColor: activeTab === "leaves" ? "var(--primary-blue)" : "#94a3b8" }}
            onClick={() => setActiveTab("leaves")}
          >
            📋 Leave Logs ({leaves.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="blueprint-card" style={{ padding: "40px", textAlign: "center" }}>
          Loading system telemetry...
        </div>
      ) : activeTab === "stats" && stats ? (
        <div>
          {/* USER STATS CARDS */}
          <h4 style={{ color: "var(--primary-blue)", marginBottom: "15px" }}>User Accounts Summary</h4>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "30px" }}>
            <div className="blueprint-card" style={{ padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: "2rem", fontWeight: "bold", color: "#3B82F6" }}>{stats.users.students}</div>
              <div style={{ color: "#64748B", fontSize: "0.9rem", marginTop: "5px" }}>🎓 Total Students</div>
            </div>
            <div className="blueprint-card" style={{ padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: "2rem", fontWeight: "bold", color: "#8B5CF6" }}>{stats.users.teachers}</div>
              <div style={{ color: "#64748B", fontSize: "0.9rem", marginTop: "5px" }}>👩‍🏫 Total Teachers</div>
            </div>
            <div className="blueprint-card" style={{ padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: "2rem", fontWeight: "bold", color: "#EC4899" }}>{stats.users.hods}</div>
              <div style={{ color: "#64748B", fontSize: "0.9rem", marginTop: "5px" }}>🏛️ Department HODs</div>
            </div>
            <div className="blueprint-card" style={{ padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: "2rem", fontWeight: "bold", color: "#10B981" }}>{stats.users.total}</div>
              <div style={{ color: "#64748B", fontSize: "0.9rem", marginTop: "5px" }}>🌐 Total Registered Users</div>
            </div>
          </div>

          {/* LEAVE STATS CARDS */}
          <h4 style={{ color: "var(--primary-blue)", marginBottom: "15px" }}>Leave Application Metrics</h4>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "20px" }}>
            <div className="blueprint-card" style={{ padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: "1.8rem", fontWeight: "bold", color: "#F59E0B" }}>{stats.leaves.pending}</div>
              <div style={{ color: "#64748B", fontSize: "0.85rem", marginTop: "5px" }}>⏳ Pending Teacher Review</div>
            </div>
            <div className="blueprint-card" style={{ padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: "1.8rem", fontWeight: "bold", color: "#3B82F6" }}>{stats.leaves.forwarded}</div>
              <div style={{ color: "#64748B", fontSize: "0.85rem", marginTop: "5px" }}>⏩ Forwarded to HOD</div>
            </div>
            <div className="blueprint-card" style={{ padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: "1.8rem", fontWeight: "bold", color: "#10B981" }}>{stats.leaves.approved}</div>
              <div style={{ color: "#64748B", fontSize: "0.85rem", marginTop: "5px" }}>✅ Approved Leaves</div>
            </div>
            <div className="blueprint-card" style={{ padding: "20px", textAlign: "center" }}>
              <div style={{ fontSize: "1.8rem", fontWeight: "bold", color: "#EF4444" }}>{stats.leaves.rejected}</div>
              <div style={{ color: "#64748B", fontSize: "0.85rem", marginTop: "5px" }}>❌ Rejected Leaves</div>
            </div>
          </div>
        </div>
      ) : activeTab === "departments" ? (
        <div className="blueprint-card">
          <div style={{ padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>🏛️ Academic Departments &amp; Assigned HODs</h4>
            <button className="blueprint-btn blueprint-btn-sm" onClick={() => setShowDeptModal(!showDeptModal)}>
              ➕ Create Department
            </button>
          </div>

          {showDeptModal && (
            <form onSubmit={handleCreateDepartment} style={{ padding: "0 20px 20px 20px", backgroundColor: "#f8fafc", borderRadius: "8px", margin: "0 20px 20px 20px" }}>
              <h5>Add New Department</h5>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "10px", alignItems: "end" }}>
                <div>
                  <label className="blueprint-label">Full Name</label>
                  <input className="blueprint-input" required placeholder="e.g. Civil Engineering" value={deptFormData.name} onChange={e => setDeptFormData({ ...deptFormData, name: e.target.value })} />
                </div>
                <div>
                  <label className="blueprint-label">Code</label>
                  <input className="blueprint-input" required placeholder="e.g. CIVIL" value={deptFormData.code} onChange={e => setDeptFormData({ ...deptFormData, code: e.target.value })} />
                </div>
                <div>
                  <label className="blueprint-label">Assign HOD</label>
                  <select className="blueprint-input" value={deptFormData.hodId} onChange={e => setDeptFormData({ ...deptFormData, hodId: e.target.value })}>
                    <option value="">Select HOD User...</option>
                    {hodUsers.map(h => <option key={h._id} value={h._id}>{h.name} ({h.email})</option>)}
                  </select>
                </div>
                <button type="submit" className="blueprint-btn">Save Department</button>
              </div>
            </form>
          )}

          <div className="blueprint-table-container">
            <table className="blueprint-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Full Name</th>
                  <th>Assigned HOD</th>
                  <th>Assign / Change HOD</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d._id}>
                    <td>
                      <span style={{ padding: "4px 10px", borderRadius: "4px", backgroundColor: "#E0F2FE", color: "#0369A1", fontWeight: "bold" }}>
                        {d.code}
                      </span>
                    </td>
                    <td><strong>{d.name}</strong></td>
                    <td>{d.hod ? d.hod.name : <span style={{ color: "#94a3b8" }}>Unassigned</span>}</td>
                    <td>
                      <select
                        className="blueprint-input"
                        style={{ padding: "4px 8px", fontSize: "0.85rem" }}
                        value={d.hod?._id || ""}
                        onChange={(e) => handleAssignHod(d._id, e.target.value)}
                      >
                        <option value="">-- Assign HOD --</option>
                        {hodUsers.map(h => <option key={h._id} value={h._id}>{h.name}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === "sections" ? (
        <div className="blueprint-card">
          <div style={{ padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>🏫 Class Sections &amp; Assigned Class Teachers</h4>
            <button className="blueprint-btn blueprint-btn-sm" onClick={() => setShowSecModal(!showSecModal)}>
              ➕ Create Section
            </button>
          </div>

          {showSecModal && (
            <form onSubmit={handleCreateSection} style={{ padding: "0 20px 20px 20px", backgroundColor: "#f8fafc", borderRadius: "8px", margin: "0 20px 20px 20px" }}>
              <h5>Add New Section</h5>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr auto", gap: "10px", alignItems: "end" }}>
                <div>
                  <label className="blueprint-label">Section Name</label>
                  <input className="blueprint-input" required placeholder="e.g. CSE-C" value={secFormData.name} onChange={e => setSecFormData({ ...secFormData, name: e.target.value })} />
                </div>
                <div>
                  <label className="blueprint-label">Department</label>
                  <select className="blueprint-input" required value={secFormData.departmentId} onChange={e => setSecFormData({ ...secFormData, departmentId: e.target.value })}>
                    <option value="">Select Dept...</option>
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name} ({d.code})</option>)}
                  </select>
                </div>
                <div>
                  <label className="blueprint-label">Academic Year</label>
                  <input className="blueprint-input" required type="number" placeholder="4" value={secFormData.year} onChange={e => setSecFormData({ ...secFormData, year: e.target.value })} />
                </div>
                <div>
                  <label className="blueprint-label">Class Teacher</label>
                  <select className="blueprint-input" value={secFormData.classTeacherId} onChange={e => setSecFormData({ ...secFormData, classTeacherId: e.target.value })}>
                    <option value="">Select Teacher...</option>
                    {teacherUsers.map(t => <option key={t._id} value={t._id}>{t.name} ({t.email})</option>)}
                  </select>
                </div>
                <button type="submit" className="blueprint-btn">Save Section</button>
              </div>
            </form>
          )}

          <div className="blueprint-table-container">
            <table className="blueprint-table">
              <thead>
                <tr>
                  <th>Section Name</th>
                  <th>Department</th>
                  <th>Academic Year</th>
                  <th>Assigned Class Teacher</th>
                  <th>Assign / Change Teacher</th>
                </tr>
              </thead>
              <tbody>
                {sections.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <span style={{ padding: "4px 10px", borderRadius: "4px", backgroundColor: "#F3E8FF", color: "#6B21A8", fontWeight: "bold" }}>
                        {s.name}
                      </span>
                    </td>
                    <td>{s.department ? `${s.department.name} (${s.department.code})` : "-"}</td>
                    <td>Year {s.year}</td>
                    <td>{s.classTeacher ? s.classTeacher.name : <span style={{ color: "#94a3b8" }}>Unassigned</span>}</td>
                    <td>
                      <select
                        className="blueprint-input"
                        style={{ padding: "4px 8px", fontSize: "0.85rem" }}
                        value={s.classTeacher?._id || ""}
                        onChange={(e) => handleAssignTeacher(s._id, e.target.value)}
                      >
                        <option value="">-- Assign Teacher --</option>
                        {teacherUsers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === "users" ? (
        <div className="blueprint-card">
          <div style={{ padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>👥 User Accounts Management</h4>
            <button className="blueprint-btn blueprint-btn-sm" onClick={() => setShowUserModal(!showUserModal)}>
              ➕ Add New User
            </button>
          </div>

          {showUserModal && (
            <form onSubmit={handleCreateUser} style={{ padding: "20px", backgroundColor: "#f8fafc", borderRadius: "8px", margin: "0 20px 20px 20px" }}>
              <h5>Create User Account (Student, Teacher, HOD, Admin)</h5>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "10px", marginBottom: "10px" }}>
                <div>
                  <label className="blueprint-label">Full Name</label>
                  <input className="blueprint-input" required placeholder="Name" value={userFormData.name} onChange={e => setUserFormData({ ...userFormData, name: e.target.value })} />
                </div>
                <div>
                  <label className="blueprint-label">Email</label>
                  <input className="blueprint-input" required type="email" placeholder="Email" value={userFormData.email} onChange={e => setUserFormData({ ...userFormData, email: e.target.value })} />
                </div>
                <div>
                  <label className="blueprint-label">Password</label>
                  <input className="blueprint-input" required type="text" value={userFormData.password} onChange={e => setUserFormData({ ...userFormData, password: e.target.value })} />
                </div>
                <div>
                  <label className="blueprint-label">Role</label>
                  <select className="blueprint-input" value={userFormData.role} onChange={e => setUserFormData({ ...userFormData, role: e.target.value })}>
                    <option value="STUDENT">Student</option>
                    <option value="TEACHER">Teacher</option>
                    <option value="HOD">HOD</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr auto", gap: "10px", alignItems: "end" }}>
                <div>
                  <label className="blueprint-label">Department</label>
                  <input className="blueprint-input" placeholder="e.g. CSE" value={userFormData.department} onChange={e => setUserFormData({ ...userFormData, department: e.target.value })} />
                </div>
                <div>
                  <label className="blueprint-label">Year / Sec</label>
                  <input className="blueprint-input" placeholder="Year 4 / CSE-A" value={userFormData.section} onChange={e => setUserFormData({ ...userFormData, section: e.target.value })} />
                </div>
                <div>
                  <label className="blueprint-label">Assigned Secs (Teachers)</label>
                  <input className="blueprint-input" placeholder="e.g. CSE-A, CSE-B" value={userFormData.assignedSections} onChange={e => setUserFormData({ ...userFormData, assignedSections: e.target.value })} />
                </div>
                <div>
                  <label className="blueprint-label">Roll / Emp ID</label>
                  <input className="blueprint-input" placeholder="Roll/Employee ID" value={userFormData.employeeId || userFormData.rollNumber} onChange={e => setUserFormData({ ...userFormData, employeeId: e.target.value, rollNumber: e.target.value })} />
                </div>
                <button type="submit" className="blueprint-btn">Create User Account</button>
              </div>
            </form>
          )}

          <div className="blueprint-table-container">
            <table className="blueprint-table">
              <thead>
                <tr>
                  <th>Name &amp; Email</th>
                  <th>Role</th>
                  <th>Department</th>
                  <th>Year / Section / Assigned</th>
                  <th>ID / Roll Number</th>
                  <th>Account Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <strong>{u.name}</strong><br />
                      <span style={{ fontSize: "0.82rem", color: "#64748b" }}>{u.email}</span>
                    </td>
                    <td>
                      <span style={{
                        padding: "3px 8px",
                        borderRadius: "4px",
                        fontSize: "0.78rem",
                        fontWeight: "bold",
                        backgroundColor: u.role === "ADMIN" ? "#FEE2E2" : u.role === "HOD" ? "#F3E8FF" : u.role === "TEACHER" ? "#E0E7FF" : "#E0F2FE",
                        color: u.role === "ADMIN" ? "#991B1B" : u.role === "HOD" ? "#6B21A8" : u.role === "TEACHER" ? "#3730A3" : "#075985"
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td>{u.department || "-"}</td>
                    <td>
                      {u.role === "STUDENT" ? (
                        <span>Year {u.year || "-"} | Sec: {u.section || "-"}</span>
                      ) : u.role === "TEACHER" ? (
                        <span>Assigned: {(u.assignedSections && u.assignedSections.length > 0) ? u.assignedSections.join(", ") : u.section || "-"}</span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{u.rollNumber || u.employeeId || "-"}</td>
                    <td>
                      <span style={{
                        padding: "3px 8px", borderRadius: "4px", fontSize: "0.78rem", fontWeight: "bold",
                        backgroundColor: u.isActive !== false ? "#D1FAE5" : "#FEE2E2",
                        color: u.isActive !== false ? "#065F46" : "#991B1B"
                      }}>
                        {u.isActive !== false ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="blueprint-btn blueprint-btn-sm"
                        style={{ backgroundColor: u.isActive !== false ? "#EF4444" : "#10B981" }}
                        onClick={() => handleToggleUserActive(u._id)}
                      >
                        {u.isActive !== false ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === "teachers" ? (
        <div className="blueprint-card">
          <div style={{ padding: "20px" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>👩‍🏫 Teachers &amp; Assigned Sections ({teacherUsers.length})</h4>
          </div>
          <div className="blueprint-table-container">
            <table className="blueprint-table">
              <thead>
                <tr>
                  <th>Teacher Info</th>
                  <th>Department</th>
                  <th>Assigned Sections</th>
                  <th>Employee ID</th>
                  <th>Account Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {teacherUsers.map(t => (
                  <tr key={t._id}>
                    <td>
                      <strong>{t.name}</strong><br />
                      <span style={{ fontSize: "0.82rem", color: "#64748b" }}>{t.email}</span>
                    </td>
                    <td>{t.department || "-"}</td>
                    <td>
                      <span style={{ fontWeight: 600, color: "var(--secondary-blue)" }}>
                        {(t.assignedSections && t.assignedSections.length > 0) ? t.assignedSections.join(", ") : (t.section || "None")}
                      </span>
                    </td>
                    <td>{t.employeeId || "-"}</td>
                    <td>
                      <span style={{
                        padding: "3px 8px", borderRadius: "4px", fontSize: "0.78rem", fontWeight: "bold",
                        backgroundColor: t.isActive !== false ? "#D1FAE5" : "#FEE2E2",
                        color: t.isActive !== false ? "#065F46" : "#991B1B"
                      }}>
                        {t.isActive !== false ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="blueprint-btn blueprint-btn-sm"
                        style={{ backgroundColor: t.isActive !== false ? "#EF4444" : "#10B981" }}
                        onClick={() => handleToggleUserActive(t._id)}
                      >
                        {t.isActive !== false ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === "hods" ? (
        <div className="blueprint-card">
          <div style={{ padding: "20px" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>🏛️ Department Heads (HODs) ({hodUsers.length})</h4>
          </div>
          <div className="blueprint-table-container">
            <table className="blueprint-table">
              <thead>
                <tr>
                  <th>HOD Info</th>
                  <th>Department</th>
                  <th>Employee ID</th>
                  <th>Department Linked</th>
                  <th>Account Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {hodUsers.map(h => {
                  const linkedDept = departments.find(d => d.hod && (d.hod._id === h._id || d.hod === h._id));
                  return (
                    <tr key={h._id}>
                      <td>
                        <strong>{h.name}</strong><br />
                        <span style={{ fontSize: "0.82rem", color: "#64748b" }}>{h.email}</span>
                      </td>
                      <td><strong>{h.department || "-"}</strong></td>
                      <td>{h.employeeId || "-"}</td>
                      <td>
                        {linkedDept ? (
                          <span style={{ padding: "3px 8px", borderRadius: "4px", backgroundColor: "#E0F2FE", color: "#0369A1", fontWeight: "bold" }}>
                            {linkedDept.name} ({linkedDept.code})
                          </span>
                        ) : (
                          <span style={{ color: "#94a3b8" }}>Not Linked in Depts</span>
                        )}
                      </td>
                      <td>
                        <span style={{
                          padding: "3px 8px", borderRadius: "4px", fontSize: "0.78rem", fontWeight: "bold",
                          backgroundColor: h.isActive !== false ? "#D1FAE5" : "#FEE2E2",
                          color: h.isActive !== false ? "#065F46" : "#991B1B"
                        }}>
                          {h.isActive !== false ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td>
                        <button
                          className="blueprint-btn blueprint-btn-sm"
                          style={{ backgroundColor: h.isActive !== false ? "#EF4444" : "#10B981" }}
                          onClick={() => handleToggleUserActive(h._id)}
                        >
                          {h.isActive !== false ? "Disable" : "Enable"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === "students" ? (
        <div className="blueprint-card">
          <div style={{ padding: "20px" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>🎓 Students Directory ({studentUsers.length})</h4>
          </div>
          <div className="blueprint-table-container">
            <table className="blueprint-table">
              <thead>
                <tr>
                  <th>Student Info</th>
                  <th>Roll Number</th>
                  <th>Department</th>
                  <th>Year &amp; Section</th>
                  <th>Account Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {studentUsers.map(s => (
                  <tr key={s._id}>
                    <td>
                      <strong>{s.name}</strong><br />
                      <span style={{ fontSize: "0.82rem", color: "#64748b" }}>{s.email}</span>
                    </td>
                    <td><strong>{s.rollNumber || "-"}</strong></td>
                    <td>{s.department || "-"}</td>
                    <td>
                      {s.year ? `Year ${s.year}` : "-"} ({s.section || "-"})
                    </td>
                    <td>
                      <span style={{
                        padding: "3px 8px", borderRadius: "4px", fontSize: "0.78rem", fontWeight: "bold",
                        backgroundColor: s.isActive !== false ? "#D1FAE5" : "#FEE2E2",
                        color: s.isActive !== false ? "#065F46" : "#991B1B"
                      }}>
                        {s.isActive !== false ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="blueprint-btn blueprint-btn-sm"
                        style={{ backgroundColor: s.isActive !== false ? "#EF4444" : "#10B981" }}
                        onClick={() => handleToggleUserActive(s._id)}
                      >
                        {s.isActive !== false ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === "assignments" ? (
        <div>
          {/* HOD TO DEPARTMENT ASSIGNMENTS */}
          <div className="blueprint-card" style={{ marginBottom: "25px" }}>
            <div style={{ padding: "20px" }}>
              <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>🏛️ Department HOD Assignments</h4>
              <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "4px" }}>
                Establish authority chains by assigning Department Heads to Academic Departments
              </p>
            </div>
            <div className="blueprint-table-container">
              <table className="blueprint-table">
                <thead>
                  <tr>
                    <th>Department Code</th>
                    <th>Department Name</th>
                    <th>Current HOD</th>
                    <th>Assign / Change HOD</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((d) => (
                    <tr key={d._id}>
                      <td>
                        <span style={{ padding: "4px 10px", borderRadius: "4px", backgroundColor: "#E0F2FE", color: "#0369A1", fontWeight: "bold" }}>
                          {d.code}
                        </span>
                      </td>
                      <td><strong>{d.name}</strong></td>
                      <td>{d.hod ? d.hod.name : <span style={{ color: "#94a3b8" }}>Unassigned</span>}</td>
                      <td>
                        <select
                          className="blueprint-input"
                          style={{ padding: "4px 8px", fontSize: "0.85rem" }}
                          value={d.hod?._id || ""}
                          onChange={(e) => handleAssignHod(d._id, e.target.value)}
                        >
                          <option value="">-- Assign HOD --</option>
                          {hodUsers.map(h => <option key={h._id} value={h._id}>{h.name} ({h.email})</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* TEACHER TO SECTION ASSIGNMENTS */}
          <div className="blueprint-card">
            <div style={{ padding: "20px" }}>
              <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>🏫 Section Class Teacher Assignments</h4>
              <p style={{ color: "#64748b", fontSize: "0.85rem", marginTop: "4px" }}>
                Establish approval chains by assigning Class Teachers to Academic Sections
              </p>
            </div>
            <div className="blueprint-table-container">
              <table className="blueprint-table">
                <thead>
                  <tr>
                    <th>Section Name</th>
                    <th>Department</th>
                    <th>Academic Year</th>
                    <th>Current Class Teacher</th>
                    <th>Assign / Change Teacher</th>
                  </tr>
                </thead>
                <tbody>
                  {sections.map((s) => (
                    <tr key={s._id}>
                      <td>
                        <span style={{ padding: "4px 10px", borderRadius: "4px", backgroundColor: "#F3E8FF", color: "#6B21A8", fontWeight: "bold" }}>
                          {s.name}
                        </span>
                      </td>
                      <td>{s.department ? `${s.department.name} (${s.department.code})` : "-"}</td>
                      <td>Year {s.year}</td>
                      <td>{s.classTeacher ? s.classTeacher.name : <span style={{ color: "#94a3b8" }}>Unassigned</span>}</td>
                      <td>
                        <select
                          className="blueprint-input"
                          style={{ padding: "4px 8px", fontSize: "0.85rem" }}
                          value={s.classTeacher?._id || ""}
                          onChange={(e) => handleAssignTeacher(s._id, e.target.value)}
                        >
                          <option value="">-- Assign Teacher --</option>
                          {teacherUsers.map(t => <option key={t._id} value={t._id}>{t.name} ({t.email})</option>)}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="blueprint-card">
          <div style={{ padding: "20px" }}>
            <h4 style={{ margin: 0, color: "var(--primary-blue)" }}>📋 Global Leave Logs</h4>
          </div>
          <div className="blueprint-table-container">
            <table className="blueprint-table">
              <thead>
                <tr>
                  <th>Student Info</th>
                  <th>Department &amp; Section</th>
                  <th>Reason &amp; Date</th>
                  <th>Status</th>
                  <th>HOD Note</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l._id}>
                    <td>
                      <strong>{l.studentId?.name || "Unknown"}</strong><br />
                      <span style={{ fontSize: "0.82rem", color: "#64748b" }}>{l.studentId?.email}</span>
                    </td>
                    <td>
                      {l.studentId?.department || "-"} ({l.studentId?.section || "-"})
                    </td>
                    <td>
                      <div>{l.reason}</div>
                      <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                        📅 {new Date(l.leaveDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                      </div>
                    </td>
                    <td>
                      <span className={getStatusClass(l.status)}>{l.status}</span>
                    </td>
                    <td>{l.hodComment || "-"}</td>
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

export default AdminDashboard;

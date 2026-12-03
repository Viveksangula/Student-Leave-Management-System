import React, { useState, useEffect } from "react";
import StudentDashboard from "./StudentDashboard";
import TeacherDashboard from "./TeacherDashboard";
import HODDashboard from "./HODDashboard";
import AdminDashboard from "./AdminDashboard";
import API from "../services/api";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const res = await API.get("/auth/user");
      setUser(res.data);
    } catch (err) {
      console.error("Failed to fetch user profile in Dashboard", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="blueprint-card" style={{ padding: "40px", textAlign: "center" }}>
        Loading dashboard profile...
      </div>
    );
  }

  const role = user?.role ? user.role.toUpperCase() : (localStorage.getItem("role") || "").toUpperCase();

  switch (role) {
    case "ADMIN":
      return <AdminDashboard user={user} />;
    case "HOD":
      return <HODDashboard user={user} />;
    case "TEACHER":
    case "CLASSTEACHER":
    case "COUNSELOR":
      return <TeacherDashboard user={user} />;
    case "STUDENT":
    default:
      return <StudentDashboard user={user} />;
  }
}

export default Dashboard;

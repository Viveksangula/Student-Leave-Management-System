import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import HODDashboard from "./pages/HODDashboard";
import Layout from "./components/Layout";

// 🛡️ Helper Component for Role-Based Protection
const ProtectedRoute = ({ children, allowedRole }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // 1. If not logged in, kick them back to login
  if (!token) {
    return <Navigate to="/login" />;
  }

  // 2. If logged in but they have the wrong role, kick them back to login
  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/login" />;
  }

  // 3. If token and role are correct, let them see the page!
  return children;
};

function App() {
  return (
    <Router>
      <Toaster position="top-center" reverseOrder={false} toastOptions={{ duration: 3000, style: { background: '#333', color: '#fff' } }} />
      <div className="App">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/login" />} />

          {/* 🛡️ PROTECTED ROUTES 🛡️ */}

          {/* Student Dashboard */}
          <Route
            path="/student-dashboard"
            element={
              <ProtectedRoute allowedRole="Student">
                <Layout role="Student">
                  <StudentDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Teacher Dashboard */}
          <Route
            path="/teacher-dashboard"
            element={
              <ProtectedRoute allowedRole="ClassTeacher">
                <Layout role="ClassTeacher">
                  <TeacherDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* HOD Dashboard */}
          <Route
            path="/hod-dashboard"
            element={
              <ProtectedRoute allowedRole="HOD">
                <Layout role="HOD">
                  <HODDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />

        </Routes>
      </div>
    </Router>
  );
}

export default App;
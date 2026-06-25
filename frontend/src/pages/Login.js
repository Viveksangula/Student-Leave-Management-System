import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert("Please fill in all fields.");
      return;
    }
    setLoading(true);
    try {
      const res = await API.post("/auth/login", {
        email: email.trim(),
        password: password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);

      if (res.data.role === "ClassTeacher") navigate("/teacher-dashboard");
      else if (res.data.role === "Student") navigate("/student-dashboard");
      else if (res.data.role === "HOD") navigate("/hod-dashboard");

    } catch (error) {
      const serverMessage = error.response?.data?.message || "Login Failed";
      alert("Error: " + serverMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div className="card" style={{ width: '100%', maxWidth: '420px', padding: '40px', margin: '20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>🎓</div>
          <h2 style={{ margin: 0, color: 'var(--primary-blue)', fontWeight: 700, fontSize: '1.6rem' }}>
            Student Leave Portal
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '0.95rem' }}>
            Sign in to manage your leave requests
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label className="blueprint-label">Email Address</label>
            <input
              className="blueprint-input"
              type="email"
              placeholder="you@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="blueprint-label">Password</label>
            <input
              className="blueprint-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="blueprint-btn"
            style={{ width: "100%", marginTop: '10px', opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In →"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "20px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "var(--secondary-blue)", textDecoration: "none", fontWeight: "600" }}>
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
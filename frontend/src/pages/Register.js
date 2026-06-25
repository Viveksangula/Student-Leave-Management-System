import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

function Register() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "Student",
        department: "",
        rollNumber: ""
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await API.post("/auth/register", formData);
            alert("Registration Successful! Please log in.");
            navigate("/login");
        } catch (err) {
            alert("Error: " + (err.response?.data?.message || "Registration Failed"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
            <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '40px', margin: '20px' }}>
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                    <div style={{ fontSize: '2.2rem', marginBottom: '8px' }}>📝</div>
                    <h2 style={{ margin: 0, color: 'var(--primary-blue)', fontWeight: 700, fontSize: '1.5rem' }}>
                        Create Account
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '0.9rem' }}>
                        Join the Student Leave Management System
                    </p>
                </div>

                <form onSubmit={handleRegister}>
                    <div className="input-group">
                        <label className="blueprint-label">Full Name</label>
                        <input className="blueprint-input" name="name" type="text" onChange={handleChange} required placeholder="John Doe" />
                    </div>

                    <div className="input-group">
                        <label className="blueprint-label">Email Address</label>
                        <input className="blueprint-input" name="email" type="email" onChange={handleChange} required placeholder="you@college.edu" />
                    </div>

                    <div className="input-group">
                        <label className="blueprint-label">Password</label>
                        <input className="blueprint-input" name="password" type="password" onChange={handleChange} required placeholder="Min. 6 characters" />
                    </div>

                    <div className="input-group">
                        <label className="blueprint-label">Select Role</label>
                        <select className="blueprint-input" name="role" onChange={handleChange}>
                            <option value="Student">Student</option>
                            <option value="ClassTeacher">Class Teacher</option>
                            <option value="HOD">HOD</option>
                        </select>
                    </div>

                    {formData.role === "Student" && (
                        <div className="input-group">
                            <label className="blueprint-label">Roll Number</label>
                            <input className="blueprint-input" name="rollNumber" type="text" onChange={handleChange} placeholder="e.g. CS21001" />
                        </div>
                    )}

                    <div className="input-group">
                        <label className="blueprint-label">Department</label>
                        <input className="blueprint-input" name="department" type="text" onChange={handleChange} required placeholder="Computer Science" />
                    </div>

                    <button
                        type="submit"
                        className="blueprint-btn"
                        style={{ width: "100%", marginTop: "8px", opacity: loading ? 0.7 : 1 }}
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account →"}
                    </button>
                </form>

                <p style={{ textAlign: "center", marginTop: "20px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                    Already have an account?{" "}
                    <Link to="/login" style={{ color: "var(--secondary-blue)", textDecoration: "none", fontWeight: "600" }}>
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default Register;

import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

function Register() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "STUDENT",
        department: "",
        year: "",
        section: "",
        assignedSections: "",
        rollNumber: "",
        employeeId: ""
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
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', padding: '20px 0' }}>
            <div className="card" style={{ width: '100%', maxWidth: '460px', padding: '36px', margin: '20px' }}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <div style={{ fontSize: '2.2rem', marginBottom: '8px' }}>📝</div>
                    <h2 style={{ margin: 0, color: 'var(--primary-blue)', fontWeight: 700, fontSize: '1.5rem' }}>
                        Create Account
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '6px', fontSize: '0.9rem' }}>
                        Join the Student Leave Management System
                    </p>
                </div>

                <form onSubmit={handleRegister}>
                    <div className="input-group">
                        <label className="blueprint-label">Full Name</label>
                        <input className="blueprint-input" name="name" type="text" onChange={handleChange} required placeholder="e.g. John Doe" />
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
                        <select className="blueprint-input" name="role" value={formData.role} onChange={handleChange}>
                            <option value="STUDENT">Student</option>
                            <option value="TEACHER">Teacher</option>
                            <option value="HOD">HOD</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>

                    {formData.role === "STUDENT" && (
                        <>
                            <div className="input-group">
                                <label className="blueprint-label">Roll Number</label>
                                <input className="blueprint-input" name="rollNumber" type="text" onChange={handleChange} required placeholder="e.g. 21CS001" />
                            </div>
                            <div className="input-group">
                                <label className="blueprint-label">Department</label>
                                <input className="blueprint-input" name="department" type="text" onChange={handleChange} required placeholder="e.g. CSE" />
                            </div>
                            <div className="input-group">
                                <label className="blueprint-label">Year</label>
                                <input className="blueprint-input" name="year" type="text" onChange={handleChange} required placeholder="e.g. 4" />
                            </div>
                            <div className="input-group">
                                <label className="blueprint-label">Section</label>
                                <input className="blueprint-input" name="section" type="text" onChange={handleChange} required placeholder="e.g. CSE-A" />
                            </div>
                        </>
                    )}

                    {formData.role === "TEACHER" && (
                        <>
                            <div className="input-group">
                                <label className="blueprint-label">Employee ID</label>
                                <input className="blueprint-input" name="employeeId" type="text" onChange={handleChange} required placeholder="e.g. EMP_T_CSEA" />
                            </div>
                            <div className="input-group">
                                <label className="blueprint-label">Department</label>
                                <input className="blueprint-input" name="department" type="text" onChange={handleChange} required placeholder="e.g. CSE" />
                            </div>
                            <div className="input-group">
                                <label className="blueprint-label">Assigned Sections (comma separated)</label>
                                <input className="blueprint-input" name="assignedSections" type="text" onChange={handleChange} required placeholder="e.g. CSE-A, CSE-B" />
                            </div>
                        </>
                    )}

                    {formData.role === "HOD" && (
                        <>
                            <div className="input-group">
                                <label className="blueprint-label">Employee ID</label>
                                <input className="blueprint-input" name="employeeId" type="text" onChange={handleChange} required placeholder="e.g. EMP_HOD_CSE" />
                            </div>
                            <div className="input-group">
                                <label className="blueprint-label">Department</label>
                                <input className="blueprint-input" name="department" type="text" onChange={handleChange} required placeholder="e.g. CSE" />
                            </div>
                        </>
                    )}

                    {formData.role === "ADMIN" && (
                        <div className="input-group">
                            <label className="blueprint-label">Employee / Admin ID</label>
                            <input className="blueprint-input" name="employeeId" type="text" onChange={handleChange} required placeholder="e.g. ADM001" />
                        </div>
                    )}

                    <button
                        type="submit"
                        className="blueprint-btn"
                        style={{ width: "100%", marginTop: "12px", opacity: loading ? 0.7 : 1 }}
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

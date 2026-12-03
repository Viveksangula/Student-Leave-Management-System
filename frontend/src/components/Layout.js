import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

function Layout({ children }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await API.get('/auth/user');
                setUser(res.data);
            } catch (err) {
                console.error("Failed to load user profile in Layout", err);
            }
        };
        fetchUser();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        navigate("/login");
    };

    const role = (user?.role || localStorage.getItem("role") || "").toUpperCase();

    const getRoleTitle = (r) => {
        switch (r) {
            case "ADMIN": return "System Admin";
            case "HOD": return "Department HOD";
            case "TEACHER":
            case "CLASSTEACHER": return "Teacher";
            case "STUDENT": default: return "Student";
        }
    };

    return (
        <div className="layout-container">
            {/* Top Main Navigation */}
            <div className="top-nav">
                <div className="nav-title">STUDENT LEAVE MANAGEMENT SYSTEM</div>
                <div className="nav-menu-icon" onClick={handleLogout} title="Logout" style={{ cursor: 'pointer' }}>
                    <span>🚪 Logout</span>
                </div>
            </div>

            {/* Sub Header (Dynamic User Info) */}
            <div className="sub-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div className="user-icon">👤</div>
                    <div className="user-details">
                        <strong>{user ? user.name : "Loading..."}</strong>
                        <span style={{
                            marginLeft: '10px',
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '0.78rem',
                            fontWeight: 'bold',
                            backgroundColor: role === "ADMIN" ? "#FEE2E2" : role === "HOD" ? "#F3E8FF" : role === "TEACHER" ? "#E0E7FF" : "#E0F2FE",
                            color: role === "ADMIN" ? "#991B1B" : role === "HOD" ? "#6B21A8" : role === "TEACHER" ? "#3730A3" : "#075985"
                        }}>
                            {getRoleTitle(role)}
                        </span>
                    </div>
                </div>

                {user && (
                    <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                        {user.department && <span>Dept: <strong>{user.department}</strong></span>}
                        {user.section && <span style={{ marginLeft: '12px' }}>Sec: <strong>{user.section}</strong></span>}
                        {user.assignedSections && user.assignedSections.length > 0 && (
                            <span style={{ marginLeft: '12px' }}>Assigned: <strong>{user.assignedSections.join(", ")}</strong></span>
                        )}
                        {user.rollNumber && <span style={{ marginLeft: '12px' }}>Roll: <strong>{user.rollNumber}</strong></span>}
                        {user.employeeId && <span style={{ marginLeft: '12px' }}>Emp ID: <strong>{user.employeeId}</strong></span>}
                    </div>
                )}
            </div>

            <div className="main-body">
                {/* Sidebar */}
                <div className="sidebar" style={{ display: 'flex', flexDirection: 'column' }}>
                    <ul className="sidebar-nav" style={{ flexGrow: 1 }}>
                        <li className={location.pathname === "/dashboard" ? "active" : ""}>
                            <Link to="/dashboard">
                                🏠 Dashboard
                            </Link>
                        </li>
                    </ul>

                    <div style={{ padding: '20px', borderTop: '1px solid #eaeaea' }}>
                        <button
                            className="blueprint-btn"
                            style={{ backgroundColor: '#dd5a65', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%' }}
                            onClick={handleLogout}
                        >
                            <span>🚪</span> Logout
                        </button>
                    </div>
                </div>

                {/* Dynamic Content Area */}
                <div className="content-area">
                    {children}
                </div>
            </div>
        </div>
    );
}

export default Layout;

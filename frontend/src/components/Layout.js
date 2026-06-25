import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

function Layout({ children, role }) {
    const location = useLocation();
    const navigate = useNavigate();
    const [userName, setUserName] = useState("Loading...");

    const roleDisplay = role === "ClassTeacher" ? "Teacher" : role === "Student" ? "Student" : "HOD";

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const res = await API.get('/auth/user');
                setUserName(res.data.name);
            } catch (err) {
                console.error("Failed to load user profile", err);
                setUserName("Unknown User");
            }
        };
        fetchUser();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        navigate("/login");
    };

    return (
        <div className="layout-container">
            {/* Top Main Navigation */}
            <div className="top-nav">
                <div className="nav-title">STUDENT LEAVE MANAGEMENT SYSTEM</div>
                <div className="nav-menu-icon" onClick={handleLogout} title="Logout" style={{ cursor: 'pointer' }}>
                    <span>🚪</span>
                </div>
            </div>

            {/* Sub Header (User Info) */}
            <div className="sub-header">
                <div className="user-icon">👤</div>
                <div className="user-details">
                    {roleDisplay}: {userName}
                </div>
            </div>

            <div className="main-body">
                {/* Sidebar */}
                <div className="sidebar" style={{ display: 'flex', flexDirection: 'column' }}>
                    <ul className="sidebar-nav" style={{ flexGrow: 1 }}>
                        <li className={location.pathname.includes("dashboard") ? "active" : ""}>
                            <Link to={`/${role === 'Student' ? 'student' : role === 'ClassTeacher' ? 'teacher' : 'hod'}-dashboard`}>
                                🏠 Dashboard
                            </Link>
                        </li>
                        {role === "Student" && (
                            <li className={location.pathname.includes("apply") ? "active" : ""}>
                                <Link to="/student-dashboard">
                                    📝 Apply Leave
                                </Link>
                            </li>
                        )}
                    </ul>

                    <div style={{ padding: '20px', borderTop: '1px solid #eaeaea' }}>
                        <button
                            className="blueprint-btn"
                            style={{ backgroundColor: '#dd5a65', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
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

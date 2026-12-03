const express = require('express');
const router = express.Router();
const { auth, roleCheck } = require('../middleware/authMiddleware');
const User = require('../models/User');
const LeaveRequest = require('../models/LeaveRequest');

// ==========================================
// ADMIN: GET SYSTEM STATS
// ==========================================
router.get('/stats', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalStudents = await User.countDocuments({ role: { $in: ['STUDENT', 'Student'] } });
        const totalTeachers = await User.countDocuments({ role: { $in: ['TEACHER', 'ClassTeacher'] } });
        const totalHods = await User.countDocuments({ role: 'HOD' });

        const totalLeaves = await LeaveRequest.countDocuments();
        const pendingLeaves = await LeaveRequest.countDocuments({ status: 'Pending' });
        const forwardedLeaves = await LeaveRequest.countDocuments({ status: 'Forwarded' });
        const approvedLeaves = await LeaveRequest.countDocuments({ status: 'Approved' });
        const rejectedLeaves = await LeaveRequest.countDocuments({ status: 'Rejected' });

        res.json({
            users: { total: totalUsers, students: totalStudents, teachers: totalTeachers, hods: totalHods },
            leaves: { total: totalLeaves, pending: pendingLeaves, forwarded: forwardedLeaves, approved: approvedLeaves, rejected: rejectedLeaves }
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// ADMIN: GET ALL USERS (Without Passwords)
// ==========================================
router.get('/users', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// ADMIN: GET ALL LEAVE REQUESTS
// ==========================================
router.get('/leaves', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const leaves = await LeaveRequest.find()
            .populate('studentId', '-password')
            .sort({ createdAt: -1 });
        res.json(leaves);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// ADMIN: CREATE USER (Student, Teacher, HOD, Admin)
// ==========================================
const bcrypt = require('bcryptjs');

router.post('/users', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const { name, email, password, role, department, year, section, assignedSections, rollNumber, employeeId } = req.body;

        let user = await User.findOne({ email: email.toLowerCase().trim() });
        if (user) {
            return res.status(400).json({ message: "User email already exists" });
        }

        let parsedAssignedSections = [];
        if (Array.isArray(assignedSections)) {
            parsedAssignedSections = assignedSections;
        } else if (typeof assignedSections === 'string' && assignedSections.trim()) {
            parsedAssignedSections = assignedSections.split(',').map(s => s.trim());
        } else if (section) {
            parsedAssignedSections = [section];
        }

        user = new User({
            name,
            email: email.toLowerCase().trim(),
            password,
            role: (role || 'STUDENT').toUpperCase(),
            department,
            year,
            section,
            assignedSections: parsedAssignedSections,
            rollNumber,
            employeeId,
            isActive: true
        });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password || 'password123', salt);

        await user.save();

        const userObj = user.toObject();
        delete userObj.password;

        res.status(201).json({ message: "User created successfully by Admin", user: userObj });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// ADMIN: EDIT / UPDATE USER
// ==========================================
router.put('/users/:id', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const { name, email, role, department, year, section, assignedSections, rollNumber, employeeId } = req.body;

        const updateFields = {};
        if (name) updateFields.name = name;
        if (email) updateFields.email = email.toLowerCase().trim();
        if (role) updateFields.role = role.toUpperCase();
        if (department !== undefined) updateFields.department = department;
        if (year !== undefined) updateFields.year = year;
        if (section !== undefined) updateFields.section = section;
        if (rollNumber !== undefined) updateFields.rollNumber = rollNumber;
        if (employeeId !== undefined) updateFields.employeeId = employeeId;

        if (assignedSections !== undefined) {
            if (Array.isArray(assignedSections)) {
                updateFields.assignedSections = assignedSections;
            } else if (typeof assignedSections === 'string') {
                updateFields.assignedSections = assignedSections.split(',').map(s => s.trim());
            }
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            updateFields,
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ message: "User updated successfully", user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// ADMIN: ENABLE / DISABLE USER
// ==========================================
router.put('/users/:id/toggle-active', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.isActive = !user.isActive;
        await user.save();

        const userObj = user.toObject();
        delete userObj.password;

        res.json({ message: `User status changed to ${user.isActive ? 'Active' : 'Disabled'}`, user: userObj });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

module.exports = router;

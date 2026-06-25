// routes/teacher.js
console.log("👩‍🏫 TEACHER ROUTES LOADED 👩‍🏫");
const express = require('express');
const router = express.Router();
const { auth, roleCheck } = require('../middleware/authMiddleware');
const LeaveRequest = require('../models/LeaveRequest');

// ==========================================
// 1. VIEW PENDING LEAVES (Waiting for Teacher/Counselor)
// ==========================================
router.get('/view-pending', auth, roleCheck(['Teacher', 'ClassTeacher', 'Counselor']), async (req, res) => {
    try {
        const pendingLeaves = await LeaveRequest.find({
            status: 'Pending'
        }).populate('studentId', 'name email rollNumber');

        res.json(pendingLeaves);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// ==========================================
// 1b. UPDATE LEAVE STATUS (Teacher/Counselor action)
// ==========================================
router.put('/update-status/:id', auth, roleCheck(['Teacher', 'ClassTeacher', 'Counselor']), async (req, res) => {
    try {
        const { status } = req.body;
        // Teachers can forward to HOD or Reject
        if (!['Forwarded', 'Rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status for Teacher.' });
        }

        const leave = await LeaveRequest.findByIdAndUpdate(
            req.params.id,
            { status: status },
            { new: true }
        ).populate('studentId', 'name email');

        if (!leave) {
            return res.status(404).json({ message: "Leave request not found" });
        }

        res.json({ message: `Leave ${status} successfully`, leave });
    } catch (error) {
        console.error("🚨 TEACHER PATCH ERROR:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// 2. VIEW APPROVED LEAVES (HOD has Approved)
// ==========================================
router.get('/view-approved', auth, roleCheck(['Teacher', 'ClassTeacher']), async (req, res) => {
    try {
        const leaves = await LeaveRequest.find({
            status: 'Approved'
        }).populate('studentId', 'name email rollNumber');

        res.json(leaves);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// ==========================================
// 3. VIEW REJECTED LEAVES (HOD has Rejected)
// ==========================================
router.get('/view-rejected', auth, roleCheck(['Teacher', 'ClassTeacher']), async (req, res) => {
    try {
        const leaves = await LeaveRequest.find({
            status: 'Rejected'
        }).populate('studentId', 'name email rollNumber');

        res.json(leaves);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

module.exports = router;
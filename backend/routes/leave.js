console.log("🚨🚨🚨 HELLO! THE NEW LEAVE.JS FILE IS SUCCESSFULLY LOADING! 🚨🚨🚨");
// ... the rest of your code

const express = require('express');
const router = express.Router();

const LeaveRequest = require('../models/LeaveRequest');
const { auth, roleCheck } = require('../middleware/authMiddleware'); // updated import
const upload = require('../middleware/upload');

// ======================
// APPLY LEAVE - Only Students
// ======================
router.post('/apply', auth, roleCheck(['Student']), upload.single('proofFile'), async (req, res) => {
    try {
        const { reason, leaveDate } = req.body;

        const newLeave = new LeaveRequest({
            studentId: req.user.id,
            reason,
            leaveDate,
            proofFile: req.file ? req.file.path : null
        });

        await newLeave.save();

        res.json({
            message: "Leave request submitted successfully",
            leave: newLeave
        });

    } catch (err) {
        console.error("🚨 LEAVE APPLY ERROR:", err); // <--- THIS IS THE MAGIC LINE
        res.status(500).send('Server Error');
    }
});

// ======================
// GET MY LEAVE REQUESTS - Only Students
// ======================
router.get('/myrequests', auth, roleCheck(['Student']), async (req, res) => {
    try {
        const leaves = await LeaveRequest.find({
            studentId: req.user.id
        }).sort({ createdAt: -1 });

        res.json(leaves);

    } catch (error) {
        console.log(error);
        res.status(500).send("Server Error");
    }
});

// ==========================================
// GET ALL LEAVE REQUESTS - Only HOD
// ==========================================
router.get('/allrequests', [auth, roleCheck(['HOD'])], async (req, res) => {
    try {
        const leaves = await LeaveRequest.find()
            .populate('studentId', 'name email rollNumber')
            .sort({ createdAt: -1 });

        res.json(leaves);
    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

// ==========================================
// GET FORWARDED LEAVE REQUESTS - Only HOD
// ==========================================
router.get('/hod-pending', [auth, roleCheck(['HOD'])], async (req, res) => {
    try {
        const leaves = await LeaveRequest.find({ status: 'Forwarded' })
            .populate('studentId', 'name email rollNumber')
            .sort({ createdAt: -1 });

        res.json(leaves);
    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

// routes/leave.js
// routes/leave.js
router.patch('/status/:id', [auth, roleCheck(['HOD'])], async (req, res) => {
    try {
        // 1. Destructure status AND hodComment from the body
        const { status, hodComment } = req.body;

        // 2. Validate that status was actually sent
        if (!status) {
            return res.status(400).json({ message: "Status is required" });
        }

        // 3. Update the database
        const leave = await LeaveRequest.findByIdAndUpdate(
            req.params.id,
            {
                $set: {
                    status: status,
                    hodComment: hodComment || "No comment" // Prevents undefined crash
                }
            },
            { new: true, runValidators: true }
        ).populate('studentId', 'name email');

        if (!leave) {
            return res.status(404).json({ message: "Leave request not found" });
        }

        res.json({ message: `Leave ${status} successfully`, leave });

    } catch (error) {
        console.error("🚨 PATCH ERROR:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// COUNSELOR ROUTES
// ==========================================
// View pending leaves for Counselor
// GET pending leaves for Counselor
// GET pending leaves for Counselor
// ==========================================
// COUNSELOR ROUTES (View Only)
// ==========================================
// GET leaves that are already approved by the HOD
router.get('/approved', auth, roleCheck(['Counselor']), async (req, res) => {
    try {
        // Counselor only sees leaves that the HOD has marked as 'Approved'
        const leaves = await LeaveRequest.find({ status: 'Approved' })
            .populate('studentId', 'name email rollNumber')
            .sort({ createdAt: -1 }); // Shows newest approvals first

        res.json(leaves);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// ==========================================
// CLASS TEACHER ROUTES
// ==========================================
// View HOD/Counselor approved leaves
router.get('/approved-leaves', [auth, roleCheck(['ClassTeacher'])], async (req, res) => {
    try {
        // This looks for ANY of these exact status matches
        const leaves = await LeaveRequest.find({
            status: { $in: ['HOD Approved', 'Approved', 'hod Approved', 'approved'] }
        }).populate('studentId', 'name email rollNumber');

        res.json(leaves);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});
// Mark attendance for approved leave
router.post('/attendance/:id', [auth, roleCheck(['ClassTeacher'])], async (req, res) => {
    try {
        const leave = await LeaveRequest.findByIdAndUpdate(
            req.params.id,
            { attendanceMarked: true },
            { new: true }
        );
        res.json({ message: "Attendance marked for leave", leave });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
const express = require('express');
const router = express.Router();
const { auth, roleCheck } = require('../middleware/authMiddleware'); // 🚨 DOUBLE CHECK THIS PATH
const LeaveRequest = require('../models/LeaveRequest');

console.log("📢 COUNSELOR ROUTES FILE HAS LOADED!");

// URL: GET http://localhost:5002/api/counselor/analytics
router.get('/analytics', auth, roleCheck(['Counselor']), async (req, res) => {
    try {
        console.log("📊 Analytics route hit!");
        const totalLeaves = await LeaveRequest.countDocuments();
        const approved = await LeaveRequest.countDocuments({ status: 'Approved' });
        const rejected = await LeaveRequest.countDocuments({ status: 'Rejected' });
        const pending = await LeaveRequest.countDocuments({ status: 'pending' });

        res.json({ totalLeaves, approved, rejected, pending });
    } catch (error) {
        console.error(error);
        res.status(500).send("Server Error");
    }
});

// URL: GET http://localhost:5002/api/counselor/leave-history
router.get('/leave-history', auth, roleCheck(['Counselor']), async (req, res) => {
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

module.exports = router; // 🚨 THIS LINE IS THE MOST IMPORTANT
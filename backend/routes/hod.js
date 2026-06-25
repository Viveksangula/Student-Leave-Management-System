console.log("👨‍💼 HOD ROUTES LOADED 👨‍💼");
const express = require('express');
const router = express.Router();
const { auth, roleCheck } = require('../middleware/authMiddleware');
const LeaveRequest = require('../models/LeaveRequest');
const sendEmail = require('../utils/sendEmail');

// ==========================================
// HOD APPROVAL & EMAIL ROUTE
// ==========================================
router.put('/status/:id', auth, roleCheck(['HOD']), async (req, res) => {
    try {
        const { status, hodComment } = req.body; // HOD sends 'Approved' or 'Rejected'

        const validStatuses = ['Approved', 'Rejected'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status. Must be Approved or Rejected.' });
        }

        // 1. Update the leave and get student's email
        const updatedLeave = await LeaveRequest.findByIdAndUpdate(
            req.params.id,
            { status: status, hodComment: hodComment || "No comment" },
            { new: true }
        ).populate('studentId', 'name email');

        if (!updatedLeave) return res.status(404).json({ message: 'Leave not found' });

        // 2. Send the email to the student automatically
        const subject = `Leave Request ${status}`;
        const text = `Hello ${updatedLeave.studentId.name},\n\nYour leave request for "${updatedLeave.reason}" has been ${status} by the HOD.\n\nRegards,\nCollege Admin`;

        await sendEmail(updatedLeave.studentId.email, subject, text);

        res.json({ message: `Leave ${status} and email sent!`, leave: updatedLeave });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// View all leaves for HOD
router.get('/all-leaves', auth, roleCheck(['HOD']), async (req, res) => {
    try {
        const leaves = await LeaveRequest.find().populate('studentId', 'name rollNumber');
        res.json(leaves);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
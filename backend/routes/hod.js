const express = require('express');
const router = express.Router();
const { auth, roleCheck } = require('../middleware/authMiddleware');
const LeaveRequest = require('../models/LeaveRequest');
const User = require('../models/User');
const Department = require('../models/Department');
const sendEmail = require('../utils/sendEmail');

const getHodDepartmentCode = async (hodUserId) => {
    const dept = await Department.findOne({ hod: hodUserId });
    if (dept) return dept.code;
    const user = await User.findById(hodUserId);
    return user ? user.department : null;
};

// ==========================================
// HOD APPROVAL & EMAIL ROUTE
// ==========================================
router.put('/status/:id', auth, roleCheck(['HOD']), async (req, res) => {
    try {
        const { status, hodComment } = req.body;

        const validStatuses = ['Approved', 'Rejected'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status. Must be Approved or Rejected.' });
        }

        const leave = await LeaveRequest.findById(req.params.id).populate('studentId', '-password');
        if (!leave) return res.status(404).json({ message: 'Leave not found' });

        // Strict authorization check: HOD can only manage leaves in their department
        const deptCode = await getHodDepartmentCode(req.user.id);
        const deptDoc = deptCode ? await Department.findOne({ code: deptCode }) : null;

        const isAssignedHod = leave.assignedHodId && leave.assignedHodId.toString() === req.user.id.toString();
        const isSameDeptStudent = leave.studentId && deptCode && leave.studentId.department === deptCode;
        const isSameDeptDoc = leave.departmentId && deptDoc && leave.departmentId.toString() === deptDoc._id.toString();

        if (!isAssignedHod && !isSameDeptStudent && !isSameDeptDoc) {
            return res.status(403).json({
                message: "Access denied: You are only authorized to review leave requests belonging to your department."
            });
        }

        leave.status = status;
        leave.hodStatus = status;
        leave.hodComment = hodComment || "No comment";
        await leave.save();

        if (leave.studentId && leave.studentId.email) {
            const subject = `Leave Request ${status}`;
            const text = `Hello ${leave.studentId.name},\n\nYour leave request for "${leave.reason}" has been ${status} by the HOD.\n\nRegards,\nCollege Admin`;
            await sendEmail(leave.studentId.email, subject, text);
        }

        res.json({ message: `Leave ${status} and email sent!`, leave });
    } catch (err) {
        console.error("🚨 HOD STATUS UPDATE ERROR:", err);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// View all leaves for HOD's department
router.get('/all-leaves', auth, roleCheck(['HOD']), async (req, res) => {
    try {
        const deptCode = await getHodDepartmentCode(req.user.id);
        if (!deptCode) {
            return res.json([]);
        }

        const deptDoc = await Department.findOne({ code: deptCode });
        const studentQuery = {
            role: { $in: ['STUDENT', 'Student'] },
            department: deptCode
        };
        const students = await User.find(studentQuery).select('_id');
        const studentIds = students.map(s => s._id);

        const conditions = [{ assignedHodId: req.user.id }];
        if (studentIds.length > 0) {
            conditions.push({ studentId: { $in: studentIds } });
        }
        if (deptDoc) {
            conditions.push({ departmentId: deptDoc._id });
        }

        const leaves = await LeaveRequest.find({ $or: conditions })
            .populate('studentId', '-password')
            .sort({ createdAt: -1 });

        res.json(leaves);
    } catch (err) {
        console.error("🚨 HOD ALL LEAVES ERROR:", err);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

module.exports = router;
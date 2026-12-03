// routes/teacher.js
const express = require('express');
const router = express.Router();
const { auth, roleCheck } = require('../middleware/authMiddleware');
const LeaveRequest = require('../models/LeaveRequest');
const Section = require('../models/Section');
const User = require('../models/User');

// Helper to find student IDs matching a teacher's assigned department & section(s)
const getTeacherStudentIds = async (teacherId) => {
    const teacher = await User.findById(teacherId);
    if (!teacher) return [];

    // 1. Query Section collection where classTeacher equals teacherId
    const sectionDocs = await Section.find({ classTeacher: teacherId });
    const sectionNamesFromDocs = sectionDocs.map(s => s.name);

    // 2. Merge with teacher model assignedSections
    const sectionsToMatch = Array.from(new Set([
        ...sectionNamesFromDocs,
        ...(teacher.assignedSections || []),
        ...(teacher.section ? [teacher.section] : [])
    ]));

    // Strictly enforce: if teacher has no assigned sections, return empty array immediately
    if (sectionsToMatch.length === 0) {
        return [];
    }

    const studentQuery = {
        role: { $in: ['STUDENT', 'Student'] },
        section: { $in: sectionsToMatch }
    };
    if (teacher.department) {
        studentQuery.department = teacher.department;
    }

    const students = await User.find(studentQuery).select('_id');
    return students.map(s => s._id);
};

// Build filter guaranteeing teacher only sees leaves for their assigned section(s)
const getTeacherLeaveFilter = async (teacherId, status) => {
    const studentIds = await getTeacherStudentIds(teacherId);
    const conditions = [{ assignedTeacherId: teacherId }];
    if (studentIds.length > 0) {
        conditions.push({ studentId: { $in: studentIds } });
    }
    const filter = { $or: conditions };
    if (status) {
        filter.status = status;
    }
    return { filter, studentIds };
};

// ==========================================
// 1. VIEW PENDING LEAVES (Matched to Teacher's Assigned Section(s))
// ==========================================
router.get('/view-pending', auth, roleCheck(['TEACHER', 'ClassTeacher', 'Counselor']), async (req, res) => {
    try {
        const { filter } = await getTeacherLeaveFilter(req.user.id, 'Pending');

        const pendingLeaves = await LeaveRequest.find(filter)
            .populate('studentId', '-password')
            .sort({ createdAt: -1 });

        res.json(pendingLeaves);
    } catch (err) {
        console.error("🚨 TEACHER VIEW PENDING ERROR:", err);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// ==========================================
// 1b. UPDATE LEAVE STATUS (Teacher Action: Forward or Reject)
// ==========================================
router.put('/update-status/:id', auth, roleCheck(['TEACHER', 'ClassTeacher', 'Counselor']), async (req, res) => {
    try {
        const { status } = req.body;
        if (!['Forwarded', 'Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status for Teacher. Must be Approved, Forwarded, or Rejected.' });
        }

        const leave = await LeaveRequest.findById(req.params.id);
        if (!leave) {
            return res.status(404).json({ message: "Leave request not found" });
        }

        // Strict authorization check: Teacher can only update leaves for students in their assigned section or assigned to them
        const studentIds = await getTeacherStudentIds(req.user.id);
        const isAssigned = leave.assignedTeacherId && leave.assignedTeacherId.toString() === req.user.id.toString();
        const isStudentInSection = studentIds.some(id => id.toString() === leave.studentId.toString());

        if (!isAssigned && !isStudentInSection) {
            return res.status(403).json({
                message: "Access denied: You are only authorized to review leave requests for your assigned section(s)."
            });
        }

        const teacherStatus = (status === 'Forwarded' || status === 'Approved') ? 'Approved' : 'Rejected';
        const overallStatus = teacherStatus === 'Approved' ? 'Forwarded' : 'Rejected';

        leave.status = overallStatus;
        leave.teacherStatus = teacherStatus;
        await leave.save();
        await leave.populate('studentId', '-password');

        res.json({ message: `Leave ${teacherStatus} by Teacher successfully`, leave });
    } catch (error) {
        console.error("🚨 TEACHER UPDATE ERROR:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// 2. VIEW APPROVED LEAVES (Approved for Teacher's Section)
// ==========================================
router.get('/view-approved', auth, roleCheck(['TEACHER', 'ClassTeacher']), async (req, res) => {
    try {
        const { filter } = await getTeacherLeaveFilter(req.user.id, 'Approved');

        const leaves = await LeaveRequest.find(filter)
            .populate('studentId', '-password')
            .sort({ createdAt: -1 });

        res.json(leaves);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

// ==========================================
// 3. VIEW REJECTED LEAVES (Rejected for Teacher's Section)
// ==========================================
router.get('/view-rejected', auth, roleCheck(['TEACHER', 'ClassTeacher']), async (req, res) => {
    try {
        const { filter } = await getTeacherLeaveFilter(req.user.id, 'Rejected');

        const leaves = await LeaveRequest.find(filter)
            .populate('studentId', '-password')
            .sort({ createdAt: -1 });

        res.json(leaves);
    } catch (err) {
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
});

module.exports = router;
const express = require('express');
const router = express.Router();

const LeaveRequest = require('../models/LeaveRequest');
const User = require('../models/User');
const Department = require('../models/Department');
const { auth, roleCheck } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

const Section = require('../models/Section');

const getHodDepartmentCode = async (hodUserId) => {
    const dept = await Department.findOne({ hod: hodUserId });
    if (dept) return dept.code;
    const user = await User.findById(hodUserId);
    return user ? user.department : null;
};

// ==========================================
// APPLY LEAVE - Steps 1 through 6
// ==========================================
const handleApplyLeave = async (req, res) => {
    try {
        // Step 1: Identify student from JWT identity
        const student = await User.findById(req.user.id).select('-password');
        if (!student) {
            return res.status(404).json({ message: "Student record not found in database" });
        }

        const { reason, leaveDate } = req.body;
        if (!reason || !leaveDate) {
            return res.status(400).json({ message: "Reason and leaveDate are required" });
        }

        // Step 2: Retrieve student's academic details from DB
        const deptCode = student.department ? student.department.toUpperCase() : null;
        const sectionName = student.section;
        const studentYear = student.year ? Number(student.year) : null;

        // Step 3: Find corresponding Department & Section documents
        let deptDoc = null;
        if (deptCode) {
            deptDoc = await Department.findOne({ code: deptCode });
        }

        let sectionDoc = null;
        if (deptDoc && sectionName) {
            sectionDoc = await Section.findOne({
                name: sectionName,
                department: deptDoc._id
            });
        }
        if (!sectionDoc && sectionName) {
            sectionDoc = await Section.findOne({ name: sectionName });
        }

        // Step 4: Retrieve class teacher assigned to that section
        let assignedTeacherId = sectionDoc ? sectionDoc.classTeacher : null;
        if (!assignedTeacherId && deptCode && sectionName) {
            const fallbackTeacher = await User.findOne({
                role: { $in: ['TEACHER', 'ClassTeacher'] },
                department: deptCode,
                section: sectionName
            });
            if (fallbackTeacher) assignedTeacherId = fallbackTeacher._id;
        }

        // Step 5: Retrieve HOD assigned to that student's department
        let assignedHodId = deptDoc ? deptDoc.hod : null;
        if (!assignedHodId && deptCode) {
            const fallbackHod = await User.findOne({
                role: 'HOD',
                department: deptCode
            });
            if (fallbackHod) assignedHodId = fallbackHod._id;
        }

        // Step 6: Create the leave request with resolved references
        const newLeave = new LeaveRequest({
            studentId: student._id,
            assignedTeacherId,
            assignedHodId,
            departmentId: deptDoc ? deptDoc._id : null,
            sectionId: sectionDoc ? sectionDoc._id : null,
            reason,
            leaveDate,
            proofFile: req.file ? req.file.path.replace(/\\/g, '/') : null
        });

        await newLeave.save();

        res.status(201).json({
            message: "Leave request submitted successfully",
            leave: newLeave,
            resolvedChain: {
                student: student.name,
                department: deptCode,
                year: studentYear,
                section: sectionName,
                assignedTeacherId,
                assignedHodId
            }
        });

    } catch (err) {
        console.error("🚨 LEAVE APPLY ERROR:", err);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
};

router.post('/apply', auth, roleCheck(['STUDENT', 'Student']), upload.single('proofFile'), handleApplyLeave);
router.post('/', auth, roleCheck(['STUDENT', 'Student']), upload.single('proofFile'), handleApplyLeave);

// ======================
// GET MY LEAVE REQUESTS - Only Students (leave.student === authenticatedUser.id)
// ======================
const handleGetMyLeaves = async (req, res) => {
    try {
        const leaves = await LeaveRequest.find({
            studentId: req.user.id
        }).sort({ createdAt: -1 });

        // Format to ensure leave.student === authenticatedUser.id and all 6 required fields are exposed
        const formattedLeaves = leaves.map(leave => ({
            _id: leave._id,
            student: leave.studentId.toString(),
            studentId: leave.studentId,
            leaveDate: leave.leaveDate,
            reason: leave.reason,
            proofFile: leave.proofFile,
            teacherStatus: leave.teacherStatus || (leave.status === 'Forwarded' || leave.status === 'Approved' ? 'Approved' : (leave.status === 'Rejected' && !leave.hodComment ? 'Rejected' : 'Pending')),
            hodStatus: leave.hodStatus || (['Approved', 'Rejected'].includes(leave.status) ? leave.status : 'Pending'),
            status: leave.status,
            hodComment: leave.hodComment || '',
            createdAt: leave.createdAt
        }));

        res.json(formattedLeaves);

    } catch (error) {
        console.error("🚨 GET MY LEAVES ERROR:", error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

router.get('/my-leaves', auth, roleCheck(['STUDENT', 'Student']), handleGetMyLeaves);
router.get('/myrequests', auth, roleCheck(['STUDENT', 'Student']), handleGetMyLeaves);

// ==========================================
// GET FORWARDED LEAVE REQUESTS - Only HOD (Matching HOD's Department)
// ==========================================
router.get('/hod-pending', auth, roleCheck(['HOD']), async (req, res) => {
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

        const leaves = await LeaveRequest.find({
            $or: conditions,
            status: 'Forwarded'
        })
        .populate('studentId', '-password')
        .sort({ createdAt: -1 });

        res.json(leaves);
    } catch (error) {
        console.error("🚨 HOD PENDING ERROR:", error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

// ==========================================
// UPDATE LEAVE STATUS BY HOD
// ==========================================
router.patch('/status/:id', auth, roleCheck(['HOD']), async (req, res) => {
    try {
        const { status, hodComment } = req.body;

        if (!status) {
            return res.status(400).json({ message: "Status is required" });
        }

        const leave = await LeaveRequest.findById(req.params.id).populate('studentId', '-password');
        if (!leave) {
            return res.status(404).json({ message: "Leave request not found" });
        }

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

        res.json({ message: `Leave ${status} successfully`, leave });

    } catch (error) {
        console.error("🚨 PATCH ERROR:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// GET SINGLE LEAVE BY ID (Strict Relationship & Ownership Check)
// ==========================================
router.get('/:id', auth, async (req, res) => {
    try {
        const leave = await LeaveRequest.findById(req.params.id).populate('studentId', '-password');
        if (!leave) {
            return res.status(404).json({ message: "Leave request not found" });
        }

        const userRole = (req.user.role || '').toUpperCase();
        const userId = req.user.id.toString();

        // 1. Admin has access
        if (userRole === 'ADMIN') {
            return res.json(leave);
        }

        // 2. Student: can ONLY access their own leave
        if (userRole === 'STUDENT') {
            const studentOwnerId = leave.studentId._id ? leave.studentId._id.toString() : leave.studentId.toString();
            if (studentOwnerId !== userId) {
                return res.status(403).json({
                    message: "Access denied: You can only view your own leave requests."
                });
            }
            return res.json(leave);
        }

        // 3. Teacher: can ONLY access leave for their assigned section(s)
        if (['TEACHER', 'CLASSTEACHER', 'COUNSELOR'].includes(userRole)) {
            const isAssigned = leave.assignedTeacherId && leave.assignedTeacherId.toString() === userId;
            let isSectionTeacher = false;

            if (leave.sectionId) {
                const sec = await Section.findById(leave.sectionId);
                if (sec && sec.classTeacher && sec.classTeacher.toString() === userId) {
                    isSectionTeacher = true;
                }
            }
            if (!isSectionTeacher && leave.studentId && leave.studentId.section) {
                const teacherUser = await User.findById(userId);
                if (teacherUser && (
                    (teacherUser.assignedSections || []).includes(leave.studentId.section) ||
                    teacherUser.section === leave.studentId.section
                )) {
                    isSectionTeacher = true;
                }
            }

            if (!isAssigned && !isSectionTeacher) {
                return res.status(403).json({
                    message: "Access denied: You are not authorized to view leave requests outside your assigned section."
                });
            }
            return res.json(leave);
        }

        // 4. HOD: can ONLY access leave for their department
        if (userRole === 'HOD') {
            const deptCode = await getHodDepartmentCode(userId);
            const deptDoc = deptCode ? await Department.findOne({ code: deptCode }) : null;

            const isAssignedHod = leave.assignedHodId && leave.assignedHodId.toString() === userId;
            const isSameDeptStudent = leave.studentId && deptCode && leave.studentId.department === deptCode;
            const isSameDeptDoc = leave.departmentId && deptDoc && leave.departmentId.toString() === deptDoc._id.toString();

            if (!isAssignedHod && !isSameDeptStudent && !isSameDeptDoc) {
                return res.status(403).json({
                    message: "Access denied: You can only view leave requests belonging to your department."
                });
            }
            return res.json(leave);
        }

        return res.status(403).json({ message: "Access denied: Unauthorized role" });

    } catch (err) {
        console.error("🚨 GET LEAVE BY ID ERROR:", err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

module.exports = router;
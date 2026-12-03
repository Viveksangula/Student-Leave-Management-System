const express = require('express');
const router = express.Router();
const Section = require('../models/Section');
const Department = require('../models/Department');
const User = require('../models/User');
const { auth, roleCheck } = require('../middleware/authMiddleware');

// ==========================================
// GET ALL SECTIONS (Authenticated)
// ==========================================
router.get('/', auth, async (req, res) => {
    try {
        const sections = await Section.find()
            .populate('department', 'name code')
            .populate('classTeacher', '-password')
            .sort({ name: 1 });
        res.json(sections);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// CREATE SECTION (Admin Only)
// ==========================================
router.post('/', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const { name, departmentId, year, classTeacherId } = req.body;

        const dept = await Department.findById(departmentId);
        if (!dept) {
            return res.status(400).json({ message: "Department not found" });
        }

        const section = new Section({
            name,
            department: departmentId,
            year: Number(year),
            classTeacher: classTeacherId || null
        });

        await section.save();

        const populated = await Section.findById(section._id)
            .populate('department', 'name code')
            .populate('classTeacher', '-password');

        res.status(201).json({ message: "Section created successfully", section: populated });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// ASSIGN CLASS TEACHER TO SECTION (Admin Only)
// ==========================================
router.put('/:id/assign-teacher', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const { classTeacherId } = req.body;

        const teacherUser = await User.findById(classTeacherId);
        if (!teacherUser || (teacherUser.role.toUpperCase() !== 'TEACHER' && teacherUser.role.toUpperCase() !== 'CLASSTEACHER')) {
            return res.status(400).json({ message: "User is not a valid Teacher" });
        }

        const section = await Section.findByIdAndUpdate(
            req.params.id,
            { classTeacher: classTeacherId },
            { new: true }
        )
        .populate('department', 'name code')
        .populate('classTeacher', '-password');

        if (!section) {
            return res.status(404).json({ message: "Section not found" });
        }

        // Add section name to teacher's assignedSections array if not present
        if (!teacherUser.assignedSections.includes(section.name)) {
            teacherUser.assignedSections.push(section.name);
            await teacherUser.save();
        }

        res.json({ message: `Assigned Teacher ${teacherUser.name} to section ${section.name}`, section });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// EDIT SECTION (Admin Only)
// ==========================================
router.put('/:id', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const { name, departmentId, year, classTeacherId } = req.body;

        const updateFields = {};
        if (name) updateFields.name = name;
        if (departmentId) updateFields.department = departmentId;
        if (year) updateFields.year = Number(year);
        if (classTeacherId !== undefined) updateFields.classTeacher = classTeacherId || null;

        const section = await Section.findByIdAndUpdate(
            req.params.id,
            updateFields,
            { new: true }
        )
        .populate('department', 'name code')
        .populate('classTeacher', '-password');

        if (!section) {
            return res.status(404).json({ message: "Section not found" });
        }

        if (classTeacherId) {
            const teacherUser = await User.findById(classTeacherId);
            if (teacherUser && !teacherUser.assignedSections.includes(section.name)) {
                teacherUser.assignedSections.push(section.name);
                await teacherUser.save();
            }
        }

        res.json({ message: "Section updated successfully", section });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

module.exports = router;

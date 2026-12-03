const express = require('express');
const router = express.Router();
const Department = require('../models/Department');
const User = require('../models/User');
const { auth, roleCheck } = require('../middleware/authMiddleware');

// ==========================================
// GET ALL DEPARTMENTS (Public / Authenticated)
// ==========================================
router.get('/', auth, async (req, res) => {
    try {
        const departments = await Department.find()
            .populate('hod', '-password')
            .sort({ code: 1 });
        res.json(departments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// CREATE DEPARTMENT (Admin Only)
// ==========================================
router.post('/', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const { name, code, hodId } = req.body;

        let dept = await Department.findOne({ code: code.toUpperCase() });
        if (dept) {
            return res.status(400).json({ message: "Department code already exists" });
        }

        dept = new Department({
            name,
            code: code.toUpperCase(),
            hod: hodId || null
        });

        await dept.save();
        res.status(201).json({ message: "Department created successfully", department: dept });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// ASSIGN HOD TO DEPARTMENT (Admin Only)
// ==========================================
router.put('/:id/assign-hod', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const { hodId } = req.body;

        const hodUser = await User.findById(hodId);
        if (!hodUser || hodUser.role.toUpperCase() !== 'HOD') {
            return res.status(400).json({ message: "User is not a valid HOD" });
        }

        const dept = await Department.findByIdAndUpdate(
            req.params.id,
            { hod: hodId },
            { new: true }
        ).populate('hod', '-password');

        if (!dept) {
            return res.status(404).json({ message: "Department not found" });
        }

        // Update user department field as well
        hodUser.department = dept.code;
        await hodUser.save();

        res.json({ message: `Assigned HOD ${hodUser.name} to ${dept.code}`, department: dept });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

// ==========================================
// EDIT DEPARTMENT (Admin Only)
// ==========================================
router.put('/:id', auth, roleCheck(['ADMIN']), async (req, res) => {
    try {
        const { name, code, hodId } = req.body;

        const updateFields = {};
        if (name) updateFields.name = name;
        if (code) updateFields.code = code.toUpperCase();
        if (hodId !== undefined) updateFields.hod = hodId || null;

        const dept = await Department.findByIdAndUpdate(
            req.params.id,
            updateFields,
            { new: true }
        ).populate('hod', '-password');

        if (!dept) {
            return res.status(404).json({ message: "Department not found" });
        }

        if (hodId) {
            await User.findByIdAndUpdate(hodId, { department: dept.code });
        }

        res.json({ message: "Department updated successfully", department: dept });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server Error", error: err.message });
    }
});

module.exports = router;

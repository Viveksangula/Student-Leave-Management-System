const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { 
        type: String,
        enum: ['STUDENT', 'TEACHER', 'HOD', 'ADMIN', 'Student', 'ClassTeacher', 'Counselor'],
        default: 'STUDENT'
    },
    department: { type: String },
    year: { type: String },
    section: { type: String },
    assignedSections: [{ type: String }],
    rollNumber: { type: String },
    employeeId: { type: String },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
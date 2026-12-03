const mongoose = require('mongoose');

const LeaveRequestSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    assignedTeacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    assignedHodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    departmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department',
        default: null
    },
    sectionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Section',
        default: null
    },
    reason: {
        type: String,
        required: true
    },
    leaveDate: {
        type: Date,
        required: true
    },
    proofFile: {
        type: String
    },
    status: {
        type: String,
        enum: ['Pending', 'Forwarded', 'Approved', 'Rejected'],
        default: 'Pending'
    },
    teacherStatus: {
        type: String,
        enum: ['Pending', 'Approved', 'Forwarded', 'Rejected'],
        default: 'Pending'
    },
    hodStatus: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    },
    hodComment: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('LeaveRequest', LeaveRequestSchema);
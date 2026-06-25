const mongoose = require('mongoose');

const LeaveRequestSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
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
        // Clean, standardized list
        enum: ['Pending', 'Forwarded', 'Approved', 'Rejected'],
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
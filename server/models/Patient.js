const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    age: {
        type: Number,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    urgency: {
        type: String,
        enum: ['Stable', 'Critical'],
        default: 'Stable'
    },
    token: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['waiting', 'serving', 'completed'],
        default: 'waiting'
    },
    joinedAt: {
        type: Date,
        default: Date.now
    },
    completedAt: {
        type: Date
    }
});

module.exports = mongoose.model('Patient', PatientSchema);

const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    roomId: {
        type: String,
        required: true,
        unique: true
    },
    roomName: {
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    participants: [{
        username: String,
        socketId: String,
        joinedAt: Date,
        leftAt: Date,
        isActive: {
            type: Boolean,
            default: true
        }
    }],
    totalMessages: {
        type: Number,
        default: 0
    },
    lastActivity: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Room', roomSchema);

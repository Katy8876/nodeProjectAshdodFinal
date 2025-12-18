const mongoose = require('mongoose');

const chatSessionSchema = new mongoose.Schema({
    roomId: {
        type: String,
        required: true
    },
    username: {
        type: String,
        required: true
    },
    socketId: {
        type: String,
        required: true
    },
    joinedAt: {
        type: Date,
        default: Date.now
    },
    leftAt: {
        type: Date
    },
    duration: {
        type: Number, // in milliseconds
        default: 0
    },
    messagesCount: {
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

// Index for queries
chatSessionSchema.index({ roomId: 1, username: 1 });
chatSessionSchema.index({ socketId: 1 });

module.exports = mongoose.model('ChatSession', chatSessionSchema);

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    roomId: {
        type: String,
        required: true,
        index: true
    },
    username: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: false
    },
    image: {
        data: String,      // base64 image data
        name: String,      // filename
        type: String       // mime type
    },
    socketId: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    timeDetails: {
        hour: Number,
        minute: Number
    },
    messageType: {
        type: String,
        enum: ['text', 'emoji', 'system'],
        default: 'text'
    },
    status: {
        type: String,
        enum: ['sent', 'delivered', 'read'],
        default: 'sent'
    }
}, {
    timestamps: true
});

// Index for faster queries
messageSchema.index({ roomId: 1, timestamp: -1 });

module.exports = mongoose.model('Message', messageSchema);

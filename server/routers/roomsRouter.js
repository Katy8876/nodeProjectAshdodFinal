const router = require("express").Router();

// Import Models

const Room = require('../models/Room');

// Get room information with participants
router.get('/room/:roomId', async (req, res) => {
    try {
        console.log("roomsRouter- 9 :", req.params.roomId);
        const room = await Room.findOne({ roomId: req.params.roomId });
        if (!room) {
            return res.status(404).json({ success: false, message: 'Room not found' });
        }
        res.json({ success: true, room });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get all rooms
router.get('/rooms', async (req, res) => {
    try {
        console.log("roomsRouter- 24 : Fetching all rooms");
        const rooms = await Room.find().sort({ lastActivity: -1 });
        res.json({ success: true, rooms });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get room statistics   - כרגע לא בשימוש 
router.get('/room/:roomId/stats', async (req, res) => {
    try {
        console.log("roomsRouter- 35 : Fetching stats for roomId:", req.params.roomId);
        const room = await Room.findOne({ roomId: req.params.roomId });
        const messageCount = await Message.countDocuments({ roomId: req.params.roomId });
        const sessions = await ChatSession.find({ roomId: req.params.roomId });
        
        const stats = {
            roomId: req.params.roomId,
            totalMessages: messageCount,
            totalParticipants: room ? room.participants.length : 0,
            activeParticipants: room ? room.participants.filter(p => p.isActive).length : 0,
            totalSessions: sessions.length,
            activeSessions: sessions.filter(s => s.isActive).length,
            lastActivity: room ? room.lastActivity : null
        };
        console.log("roomsRouter- 36 : Stats for roomId:", req.params.roomId, stats ,messageCount, sessions.length, room ? room.participants.length : 0, room ? room.participants.filter(p => p.isActive).length : 0, sessions.filter(s => s.isActive).length);
        console.log("roomsRouter- 37 : Stats for roomId:", room ? room.lastActivity : null);
        
        res.json({ success: true, stats });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
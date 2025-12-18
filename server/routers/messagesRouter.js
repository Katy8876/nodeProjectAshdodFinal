const router = require("express").Router();

// Import Models

const Message = require('../models/Message');


router.get('/messages/:roomId', async (req, res) => {
    try {
        const messages = await Message.find({ roomId: req.params.roomId })
            .sort({ timestamp: 1 })
            .limit(100); // Limit to last 100 messages
        res.json({ success: true, messages });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get user chat history
router.get('/user/:username/messages', async (req, res) => {
    try {
        console.log('messageRouter- 22 :', req.params.username);
        const messages = await Message.find({ username: req.params.username })
            .sort({ timestamp: -1 })
            .limit(50);
        res.json({ success: true, messages });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


// Delete old messages (optional cleanup endpoint)
// מחיקת הודעות ישנות (נקודת קצה לניקוי אופציונלי)
router.delete('/messages/cleanup/:days', async (req, res) => {
    try {
        console.log('messagesRouter- 36 :', req.params.days);
        const daysAgo = new Date();
        //
        daysAgo.setDate(daysAgo.getDate() - parseInt(req.params.days));
        // Delete messages older than specified days
        const result = await Message.deleteMany({ timestamp: { $lt: daysAgo } });
        res.json({ 
            success: true, 
            message: `Deleted ${result.deletedCount} messages older than ${req.params.days} days` 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});


module.exports = router;

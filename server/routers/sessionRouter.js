const router = require("express").Router();

// Import Models

const ChatSession = require('../models/ChatSession');


// Get chat sessions for a user
router.get('/user/:username/sessions', async (req, res) => {
    try {
        const sessions = await ChatSession.find({ username: req.params.username })
            .sort({ joinedAt: -1 });
        res.json({ success: true, sessions });
        console.log("sessionRouter- 14 : Retrieved", sessions.length, "sessions for user", req.params.username);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});



module.exports = router;

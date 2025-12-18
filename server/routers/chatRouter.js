const express = require('express');
const router = express.Router();
const chatBl = require('../bl`s/chatBl');


// GET /api/messages/:roomId - Get all messages in a room
router.get('/messages/:roomId', async (req, res) => {
    console.log('📨 API- 7: Fetching messages for roomId:', req.params.roomId);
    try {
        const { roomId } = req.params;
        console.log('📨 API: Getting messages for room:', roomId);
        const messages = await chatBl.getMessagesByRoom(roomId);
        console.log('📨 API 12: Found', messages.length, 'messages');
        res.json(messages);
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});

// GET /api/rooms/:username - Get all rooms for a user
router.get('/rooms/:username', async (req, res) => {
    try {
        const { username } = req.params;
        console.log('🏠 API: Getting rooms for user:', username);
        const rooms = await chatBl.getRoomsByUsername(username);
        console.log('🏠 API 26: Found', rooms.length, 'rooms');
        res.json(rooms);
    } catch (error) {
        console.error('Error fetching rooms:', error);
        res.status(500).json({ error: 'Failed to fetch rooms' });
    }
});

// GET /api/room-participants/:roomId - Get participant count for a room
router.get('/room-participants/:roomId', async (req, res) => {
    try {
        const { roomId } = req.params;
        console.log('👥 API 38: Getting participant count for room:', roomId);
        const count = await chatBl.getRoomParticipantsCount(roomId);
        console.log('👥 API 40: Count:', count);
        res.json({ count });
    } catch (error) {
        console.error('Error fetching participant count:', error);
        res.status(500).json({ error: 'Failed to fetch participant count' });
    }
});

// GET /api/room-participants-list/:roomId - Get all participants for a room
router.get('/room-participants-list/:roomId', async (req, res) => {
    try {
        const { roomId } = req.params;
        console.log('👥 API: Getting participants list for room:', roomId);
        const participants = await chatBl.getRoomParticipantsList(roomId);
        console.log('👥 API 54: Found', participants.length, 'unique participants');
        res.json(participants);
    } catch (error) {
        console.error('Error fetching participants list:', error);
        res.status(500).json({ error: 'Failed to fetch participants list' });
    }
});

// GET /api/room-details/:roomId/:username - Get room details for a specific user
router.get('/room-details/:roomId/:username', async (req, res) => {
    try {
        const { roomId, username } = req.params;
        const details = await chatBl.getRoomDetails(roomId, username);
        res.json(details);
    } catch (error) {
        console.error('Error fetching room details:', error);
        res.status(500).json({ error: 'Failed to fetch room details' });
    }
});

// GET /api/rooms-with-counts/:username - Get all rooms with participant and message counts
router.get('/rooms-with-counts/:username', async (req, res) => {
    try {
        const { username } = req.params;
        console.log('📊 API 78: Getting all room counts for user:', username);
        const roomsWithCounts = await chatBl.getAllRoomsWithCounts(username);
        console.log('📊 API: Found counts for', roomsWithCounts.length, 'rooms');
        res.json(roomsWithCounts);
    } catch (error) {
        console.error('Error fetching rooms with counts:', error);
        res.status(500).json({ error: 'Failed to fetch rooms with counts' });
    }
});

module.exports = router;

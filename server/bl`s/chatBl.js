const Room = require('../models/Room');
const Message = require('../models/Message');
const ChatSession = require('../models/ChatSession');

// Get messages by room
const getMessagesByRoom = async (roomId) => {
    try {
        const messages = await Message.find({ roomId }).sort({ timestamp: 1 });
        console.log(`chatBl- 9 Retrieved ${messages.length} messages for roomId: ${roomId}`);
        return messages;
    } catch (error) {
        console.error('Error getting messages:', error);
        throw error;
    }
};

// Get rooms by username
const getRoomsByUsername = async (username) => {
    try {
        const rooms = await Room.find({ 'participants.username': username });
        const formattedRooms = rooms.map(room => { //   בודק משתמשים בחדר 
            // Count unique participants by username - מסנן כפילויות
            const uniqueParticipants = [...new Set(room.participants.map(p => p.username))];  // מכל החדרים  מסנן כפילות משתמשים 
            console.log("chatBl- 24 Room:", room.roomId, "Unique participants count:", uniqueParticipants.length);
            return {  // מחזיר את המידע של החדרים
                roomId: room.roomId,
                roomName: room.roomName,
                messagesCount: room.totalMessages,
                participantsCount: uniqueParticipants.length,
                lastActivity: room.lastActivity,
                createdAt: room.createdAt
            };
        });
        console.log ("chatBl- 35 Retrieved", formattedRooms.length, "rooms for user:", username);
        return formattedRooms;
    } catch (error) {
        console.error('Error getting rooms:', error);
        throw error;
    }
};

//  מחזיר את כל החדרים עם מספר המשתתפים למשתמש מסויים
const getAllRoomsWithCounts = async (username) => {
    try {
        const rooms = await Room.find({ 'participants.username': username });
        const roomsWithCounts = rooms.map(room => {
            // Count unique participants by username
            const uniqueParticipants = [...new Set(room.participants.map(p => p.username))];
            return {
                roomId: room.roomId,
                participantsCount: uniqueParticipants.length,
                messagesCount: room.totalMessages
            };
        });
        console.log    ("chatBl- 55 Retrieved", roomsWithCounts.length, "rooms with counts for user:", username);
        return roomsWithCounts;
    } catch (error) {
        console.error('Error getting rooms with counts:', error);
        throw error;
    }
};

// Get room participants count
const getRoomParticipantsCount = async (roomId) => {
    try {
        const room = await Room.findOne({ roomId });
        if (!room) return 0;
        
        //creates a Set, which automatically removes duplicate usernames
        const uniqueParticipants = [...new Set(room.participants.map(p => p.username))];  // בודק ייחודיות לפי שם משתמש - אין כפילויות 
        console.log("chatBl- 71 Room:", roomId, "Unique participants count:", uniqueParticipants.length);
        return uniqueParticipants.length;  // מחזיר את אורך המערך 
    } catch (error) {
        console.error('Error getting participants count:', error);
        throw error;
    }
};

// Get all participants for a room (unique usernames)
const getRoomParticipantsList = async (roomId) => {
    try {
        const room = await Room.findOne({ roomId });
        if (!room) return [];
        
        // Get unique participants with their latest join info
        const participantsMap = new Map();
        room.participants.forEach(p => {
            //אם המשתמש כבר קיים - שומר את המשתמש עם זמן הצטרפות המאוחר יותר
            if (!participantsMap.has(p.username) || p.joinedAt > participantsMap.get(p.username).joinedAt) {
                participantsMap.set(p.username, {
                    username: p.username,
                    joinedAt: p.joinedAt,
                    isActive: p.isActive
                });
            }
        });
    console.log("chatBl- 95 Room:", roomId, "Unique participants found:", participantsMap.size);
        //.from converts the Map values back to an array
        return Array.from(participantsMap.values());
    } catch (error) {
        console.error('Error getting participants list:', error);
        throw error;
    }
};

// מחזיר פרטים על החדר : מתי נוצר, מתי המשתמש הצטרף ושם החדר
const getRoomDetails = async (roomId, username) => {
    try {
        const room = await Room.findOne({ roomId });        
        if (!room) {
            return { success: false, message: 'Room not found' };
        }
        
        const userParticipant = room.participants.find(p => p.username === username);
        const userJoinedAt = userParticipant ? userParticipant.joinedAt : null;
        console.log("chatBl- 114 Room details for roomId:", roomId, "and user:", username, "Room created at:", room.createdAt, "User joined at:", userJoinedAt, "Room name:", room.roomName,"userParticipant:",userParticipant);
        return { 
            success: true, 
            roomCreatedAt: room.createdAt,
            userJoinedAt: userJoinedAt,
            roomName: room.roomName
        };
    } catch (error) {
        console.error('Error getting room details:', error);
        throw error;
    }
};

// Create message
const createMessage = async (messageData) => {
    try {
        const message = new Message(messageData);
        await message.save();
        console.log("chatBl- 132 Created message in roomId:", messageData.roomId, "by user:", messageData.username);
        return message;
    } catch (error) {
        console.error('Error creating message:', error);
        throw error;
    }
};

// Create or find room
const findOrCreateRoom = async (roomId, socketId, username) => {
    try {
        let room = await Room.findOne({ roomId });
        
        if (!room) {
            room = new Room({
                roomId,
                roomName: roomId,
                participants: [{
                    username,
                    socketId,
                    joinedAt: new Date(),
                    isActive: true
                }],
                createdAt: new Date()
            });
            await room.save();  // Save the new room to the database
            console.log(`chatBl-158✅ New room created: ${roomId}`);
        } else {
            const existingParticipant = room.participants.find(p => p.username === username);
            
            if (!existingParticipant) {
                room.participants.push({
                    username,
                    socketId,
                    joinedAt: new Date(),
                    isActive: true
                });
                await room.save();
                console.log(`chatBl-170 New participant added to room ${roomId}: ${username}`);
            } else {
                // Update existing participant's socket and activity status
                existingParticipant.isActive = true;
                existingParticipant.socketId = socketId;
                if (!existingParticipant.isActive) {
                    existingParticipant.joinedAt = new Date();
                }
                await room.save();
                console.log(`chatbl-179✅ Participant updated in room ${roomId}: ${username} (socketId: ${socketId})`);
            }
        }
        
        return room;
    } catch (error) {
        console.error('Error finding/creating room:', error);
        throw error;
    }
};

// Update room activity 
const updateRoomActivity = async (roomId) => {
    try {
        console.log(`chatBl- 193 Updating activity for room: ${roomId}`);
        await Room.findOneAndUpdate(
            { roomId },
            { 
                $inc: { totalMessages: 1 },   //increment 1
                $set: { lastActivity: new Date() }  //update last activity
            }
        );
    } catch (error) {
        console.error('Error updating room activity:', error);
        throw error;
    }
};

// Create chat session
const createChatSession = async (roomId, socketId, username) => {
    try {
        const session = new ChatSession({
            socketId,
            username,
            roomId,
            joinedAt: new Date()
        });
        await session.save();
        console.log(`chatBl- 210 Created chat session for user: ${username} in room: ${roomId} with socketId: ${socketId}`);
        return session;
    } catch (error) {
        console.error('Error creating chat session:', error);
        throw error;
    }
};

// Find chat session
const findChatSession = async (socketId) => {
    try {
        console.log('chatBl- 228 Finding chat session for socketId:', socketId);
        return await ChatSession.findOne({ socketId, leftAt: null });
    } catch (error) {
        console.error('Error finding chat session:', error);
        throw error;
    }
};

// Update chat session
const updateChatSession = async (sessionId, duration) => {
    try {
        await ChatSession.findByIdAndUpdate(sessionId, {
            $set: { leftAt: new Date(), duration }
        });
        console.log(`chatBl- 242 Updated chat session ${sessionId} with leftAt and duration: ${duration}`);
    } catch (error) {
        console.error('Error updating chat session:', error);
        throw error;
    }
};

// Increment chat session message count
const incrementSessionMessageCount = async (roomId, socketId) => {
    try {
        await ChatSession.findOneAndUpdate(
            { roomId, socketId, leftAt: null },
            { $inc: { messagesSent: 1 } }
        );
        console.log(`chatBl- 256 Incremented message count for session in room: ${roomId} with socketId: ${socketId}`);
    } catch (error) {
        console.error('Error incrementing session message count:', error);
        throw error;
    }
};

module.exports = {
    getMessagesByRoom,
    getRoomsByUsername,
    getRoomParticipantsCount,
    getRoomParticipantsList,
    getRoomDetails,
    createMessage,
    findOrCreateRoom,
    updateRoomActivity,
    createChatSession,
    findChatSession,
    updateChatSession,
    incrementSessionMessageCount,
    getAllRoomsWithCounts
};

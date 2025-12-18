const UserModel = require("../models/User");

// Import models
const User = require('../models/User');
const Message = require('../models/Message');
const Room = require('../models/Room');
const ChatSession = require('../models/ChatSession');

// Helper function to get local time (UTC+2 for Israel)
const getLocalDate = () => {
    const now = new Date();
    // Add 2 hours to UTC time
    now.setHours(now.getHours() + 2);
    console.log;("allblls - 14  Local Date:", now);
    return now;
};

// מציאת משתמש ועדכון או יצירה אם לא קיים
const findOneUserAndUpdate = async(username, socketid) => {
    try {
        console.log("allblls - 20  Updating user:", username, socketid);
        await User.findOneAndUpdate(
            { username: username, socketId: socketid },
            { 
                username: username,
                socketId: socketid,
                lastActive: getLocalDate()
            },
            { upsert: true, new: true }
        );
    } catch (error) {
        return "Error reading Data from DB: " + error.message
    }
}

//
const findOneRoom = async(roomid, socketid, username) => {
    let room = await Room.findOne({ roomId: roomid });
    if (!room) {
        room = await Room.create({
            roomId: roomid,
            roomName: roomid,
            participants: [{
                username: username,
                socketId: socketid,
                joinedAt: getLocalDate(),
                isActive: true
            }]
        });
        console.log(`✅ Created new room ${roomid} and added participant ${username}`);
        return room;
    } else {
        // Add participant to room if not already present         
        // הוסף משתמש לחדר אם לא קיים
        const participantExists = room.participants.some(
            p => p.username === username && p.isActive
        );
        console.log("allblls - 55  participantExists:", participantExists);
        if (!participantExists) {
            room.participants.push({
                username: username,
                socketId: socketid,
                joinedAt: getLocalDate(),
                isActive: true
            });
            room.lastActivity = getLocalDate();
            await room.save();
            console.log(`✅ Added participant ${username} to room ${roomid}`);
        } else {
            console.log(`ℹ️ User ${username} already exists as active participant in room ${roomid}`);
        }
        return room;
    }
}

// יצירת סשן צ'אט חדש
const chatSessionCreate = async(roomid, socketid, username) => {
    const session = await ChatSession.create({
        roomId: roomid,
        username: username,
        socketId: socketid,
        joinedAt: getLocalDate(),
        isActive: true,
        messagesCount: 0
    });
    console.log(`✅ Chat session created: User ${username} joined room ${roomid} with socket ${socketid}`);
    return session;
}

// יצירת הודעה חדשה
const messageCreate = async(messageData) => {
    const savedMessage = await Message.create(messageData);
    console.log('from bls✅ Message saved to database:', savedMessage._id);
    return savedMessage;
}

// עדכון חדר עם ספירת הודעות אחרונה
const findOneRoomAndUpdate = async(data) => {
    await Room.findOneAndUpdate(
        { roomId: data },
        { 
            $inc: { totalMessages: 1 },   //increment 1
            lastActivity: getLocalDate() 
        }
    );
}

// עדכון סשן צ'אט עם ספירת הודעות אחרונה
const findOneChatSessionAndUpdate = async(data, socketid) => {
    await ChatSession.findOneAndUpdate(
        { 
            socketId: socketid,
            roomId: data,
            isActive: true
        },
        { 
            $inc: { messagesCount: 1 }   //increment 1
        }
    );
}

//  socketId מציאת סשן צ'אט פעיל לפי 
const findOneChatSession = async(socketid) => {
    const session = await ChatSession.findOne({ 
        socketId: socketid,
        isActive: true
    });
    return session;
}

// ID עדכון סשן צ'אט לפי 
const findChatSession_ByIdAndUpdate = async(session_id, duration) => {
    await ChatSession.findByIdAndUpdate(session_id, {
        leftAt: getLocalDate(),
        duration: duration,
        isActive: false
    });
}

// קבלת כל ההודעות עבור חדר מסוים ומיון לפי סדר זמן כרונולוגי
const getMessagesByRoom = async(roomId) => {
    try {
        const messages = await Message.find({ roomId: roomId })
            .sort({ timestamp: 1 })  // Sort by timestamp ascending (oldest first)
            .lean();  // Convert to plain JavaScript objects for better performance //
            /* lean() ממיר את תוצאות Mongoose לאובייקטי JavaScript פשוטים
                יתרונות:  ביצועים טובים יותר (קל יותר)   פחות זיכרון */
        return messages;
    } catch (error) {
        console.error('Error fetching messages:', error);
        return [];
    }
}

//מקבל את כל החדרים שהמשתמש הצטרף אליהם - messages and chat sessions בהתבסס על  שתי הטבלאות                 
const getRoomsByUsername = async(username) => {
    try {
        console.log('Fetching rooms for username:', username);
        
        // Get unique room IDs from messages this user has sent
        const messageRooms = await Message.distinct('roomId', { username: username });
        console.log('Found rooms from messages:', messageRooms.length);
        
        // Also get rooms from chat sessions
        const sessions = await ChatSession.find({ username: username })
            .select('roomId joinedAt')   // Select only roomId and joinedAt fields
            .sort({ joinedAt: -1 })
            .lean();
        
        console.log('Found sessions:', sessions.length);
        
        // Combine both sources and get unique rooms
        const roomIds = new Set();
        const roomJoinTimes = new Map();
        
        // Add rooms from messages
        messageRooms.forEach(roomId => {
            roomIds.add(roomId);
        });
        
        // Add rooms from sessions and track join times
        sessions.forEach(session => {
            roomIds.add(session.roomId);
            if (!roomJoinTimes.has(session.roomId)) {
                roomJoinTimes.set(session.roomId, session.joinedAt);
            }
        });
        
        // Build the result array with room details
        const uniqueRooms = [];
        for (const roomId of roomIds) {
            //  הודעות של כל המשתמשים בחדר מסויים
            const totalMessages = await Message.countDocuments({ roomId: roomId });
            
            // Get user's message count in this room
            // הודעות של המשתמש בחדר ספייציפי
            const userMessages = await Message.countDocuments({ 
                roomId: roomId, 
                username: username 
            });
            
            uniqueRooms.push({
                roomId: roomId,
                lastJoined: roomJoinTimes.get(roomId) || new Date(),
                messagesCount: totalMessages,
                userMessagesCount: userMessages
            });
        }
        
        // Sort by last joined (most recent first)
        // מיין לפי זמן הצטרפות אחרון
        uniqueRooms.sort((a, b) => b.lastJoined - a.lastJoined);
        
        console.log('Unique rooms found:', uniqueRooms.length);
        return uniqueRooms;
    } catch (error) {
        console.error('Error fetching rooms:', error);
        return [];
    }
}

// Get total unique participants for a room from database
// טוען את כל המשתתפים הייחודיים לחדר מטבלה
const getRoomParticipantsCount = async(roomId) => {
    try {
        console.log('Fetching participants count for room:', roomId);
        
        // טוען את כל המשתתפים הייחודיים לחדר מטבלה
        const room = await Room.findOne({ roomId: roomId });
        const usersFromRoom = room ? room.participants.map(p => p.username) : [];
        
        // טוען את כל המשתתפים *** הייחודיים  **** מהודעות בחדר זה
        const usersFromMessages = await Message.distinct('username', { roomId: roomId });
        
        // טוען את כל המשתתפים הייחודיים מסשנים בחדר זה
        const usersFromSessions = await ChatSession.distinct('username', { roomId: roomId });
        
        // שילוב של כל שלושת המקורות לרשימה מלאה
        const allUsers = new Set([...usersFromRoom, ...usersFromMessages, ...usersFromSessions]);
        
        console.log('Total unique participants in room', roomId, ':', allUsers.size);
        console.log('Sources - Room:', usersFromRoom.length, 'Messages:', usersFromMessages.length, 'Sessions:', usersFromSessions.length);
        return allUsers.size;
    } catch (error) {
        console.error('Error fetching room participants count:', error);
        return 0;
    }
}

const router = require("../routers/router");
const authRouter = require("../routers/authRouter");
const usersRouter = require("../routers/usersRouter");

module.exports = {
    findOneUserAndUpdate,
    findOneRoom,
    chatSessionCreate,
    messageCreate,
    findOneRoomAndUpdate,
    findOneChatSessionAndUpdate,
    findOneChatSession,
    findChatSession_ByIdAndUpdate,
    getMessagesByRoom,
    getRoomsByUsername,
    getRoomParticipantsCount,
    router,
    authRouter,
    usersRouter
}

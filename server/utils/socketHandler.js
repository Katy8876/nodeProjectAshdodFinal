const chatBl = require('../bl`s/chatBl');

// Store online users: { socketId, username, roomId }
const onlineUsers = [];  //  רשימת משתמשים שלי 

// פונקציית עזר לקבלת המשתמשים שהתחברו לחדר מסוים
const getOnlineUsersInRoom = (roomId) => {
    console.log ("Getting online users for room:", roomId);
    return onlineUsers.filter(user => user.roomId === roomId);
};

// פונקציית עזר להסרת משתמש מרשימת המשתמשים הרשומים שלי
const removeUserFromOnlineUsers = (socketId) => {
    const index = onlineUsers.findIndex(user => user.socketId === socketId);
    if (index !== -1) {
        console .log ("l16-Removing user with socketId:", socketId," from online users", onlineUsers[index],"index:",index);
        return onlineUsers.splice(index, 1)[0];
    }
    return null;
};

// פונקציית עזר להוספה או עדכון משתמש ברשימת המשתמשים 
const addOrUpdateOnlineUser = (socketId, username, roomId) => {
    const existingUserIndex = onlineUsers.findIndex(u => u.socketId === socketId);
    console,log ("L-25 -Adding/Updating online user:", { socketId, username, roomId });
    console.log("L-26 - Existing user index:", existingUserIndex);
    if (existingUserIndex !== -1) {
        // מעדכן משתמש קיים
        onlineUsers[existingUserIndex] = { socketId, username, roomId };
    } else {
        //הוסף משתמש חדש
        onlineUsers.push({ socketId, username, roomId });
    }
};

// Initialize socket handlers
const initializeSocketHandlers = (io) => {
    io.on('connection', (socket) => {  //   חיבור חדש
        console.log('L-37🔌 New connection:', socket.id);

        // Join room handler
        socket.on('join_room', async (data) => {  
            try {
                const { roomId, username } = data;
                console.log(`L-43 -👤 ${username} joining room: ${roomId}`);
                
                // Join socket room
                socket.join(roomId); // מצטרף לחדר ספציפי
                
                // Create or find room in database
                await chatBl.findOrCreateRoom(roomId, socket.id, username);
                console.log (`L-50 - Room ${roomId} found/created in DB for ${username}`);
                // Add to online users
                addOrUpdateOnlineUser(socket.id, username, roomId);
                console.log ("L-54 - Online users after adding:", onlineUsers);
                
                // Create chat session
                console.log("L-56 - Creating chat session for:", { roomId, socketId: socket.id, username });
                await chatBl.createChatSession(roomId, socket.id, username);
                
                // Get online users in this room
                console.log("L-61 - Fetching online users for room:", roomId);
                const roomUsers = getOnlineUsersInRoom(roomId); //פונה לפונקציית העזר המקומית לעדכון מערך משתמשים מקומי 
                
                // Emit updated online users to all in room
                console,log ("L-64 - Emitting online users to room:", roomId, roomUsers);
                io.to(roomId).emit('online_users', roomUsers);  //- מאפשר לקליינט שידור אישי  שולח לכל המשתמשים בחדר את רשימת המשתמשים המעודכנת שרת מחזיר לקליינט שביקש את המידע 
                
                // Emit user_joined event to notify all components
                console.log ("L-69 - Emitting user_joined for:", username);

                //io.to(roomId) - מכוון את השידור לכל המשתמשים המחוברים לחדר הספציפי
                io.to(roomId).emit('user_joined', {
                    roomId,
                    username,
                    timestamp: new Date(),
                    totalParticipants: roomUsers.length
                });
                
                console.log(`✅ ${username} joined ${roomId}. Online users:`, roomUsers);
            } catch (error) {
                console.error('❌ Error joining room:', error);
                socket.emit('error', { message: 'Failed to join room' }); // שולח הודעת שגיאה לקליינט שביקש להצטרף לחדר
            }
        });

        // פונקציה שמחזירה את רשימת המשתמשים המחוברים לחדר ספציפי
        socket.on('get_online_users', (roomId) => {
            const roomUsers = getOnlineUsersInRoom(roomId);
            console.log ("L-86 - Sending online users for room:", roomId, roomUsers);
            socket.emit('online_users', roomUsers);  // Send only to requesting socket
        });

        // Send message handler
        socket.on('send_message', async (messageData) => {
            try {
                const { roomId, username, message, image } = messageData;
                console.log(`📨 Message from ${username} in room ${roomId}`);
                console.log('   Message text:', message || '(empty)');
                if (image) {
                    console.log('   Image data:', {
                        name: image.name,
                        type: image.type,
                        dataLength: image.data ? image.data.length : 0,
                        hasData: !!image.data
                    });
                }
                
                const timestamp = new Date();
                const newMessage = {
                    roomId,
                    username,
                    message: message || '',
                    timestamp,
                    socketId: socket.id,
                    timeDetails: {
                        hour: timestamp.getHours(),
                        minute: timestamp.getMinutes()
                    }
                };
                
                // Add image if present
                if (image) {
                    newMessage.image = {
                        data: image.data,
                        name: image.name,
                        type: image.type
                    };
                    console.log(`📸 Image added to message object`);
                }
                
                // Save message to database
                console.log('💾 Saving message to database...');
                const savedMessage = await chatBl.createMessage(newMessage);
                console.log(`✅ Message saved to DB with ID: ${savedMessage._id}`);
                if (savedMessage.image) {
                    console.log(`   └─ Image saved: ${savedMessage.image.name}`);
                }
                
                // Update room activity (increments totalMessages)
                console.log ("L-119 - Updating room activity for room:", roomId);
                await chatBl.updateRoomActivity(roomId);
                
                // Increment session message count
                console.log ("L-123 - Incrementing message count for session:", socket.id," room:", roomId);
                await chatBl.incrementSessionMessageCount(roomId, socket.id);
                
                // Get updated message count from database
                const messages = await chatBl.getMessagesByRoom(roomId);
                const messageCount = messages.length;
                console.log ("L-129 - Total messages in room after increment:", messageCount);
                console.log ("L-130 - Preparing to emit message and count update to room:", messageCount);
                // Prepare message for broadcast with time details
                const messageToEmit = {
                    ...newMessage,
                    time: {
                        hour: timestamp.getHours(),
                        minute: timestamp.getMinutes()
                    }
                };
                console.log ("L-137 - Emitting message to room:", roomId);
                if (messageToEmit.image) {
                    console.log("   └─ Message includes image data");
                }

                // עדכון ממשק כל המשתמשים בחדר עם ההודעה החדשה
                io.to(roomId).emit('receive_message', messageToEmit);
                
                // עדכון מספר ההודעות לכל המשתמשים בחדר
                io.to(roomId).emit('message_count_update', {
                    roomId,
                    count: messageCount
                });
                
                console.log(`💬 Message in ${roomId} from ${username}. Total messages: ${messageCount}`);
                if (image) {
                    console.log(`   └─ Contains image: ${image.name} (${Math.round(image.data.length / 1024)}KB)`);
                }
            } catch (error) {
                console.error('❌ Error sending message:', error);
                socket.emit('error', { message: 'Failed to send message' });  // שולח הודעת שגיאה לקליינט שביקש לשלוח הודעה
            }
        });

        // פונקציה שמטפלת ביציאה מחדר
        socket.on('leave_room', async (data) => {
            try {
                const { roomId, username } = data;
                console.log(`🚪 ${username} leaving room: ${roomId}`);
                
                // Leave socket room
                socket.leave(roomId);
                
                // Remove from online users
                const removedUser = removeUserFromOnlineUsers(socket.id);  // פונקציית עזר מקומית להסרת משתמש
                console .log ("L-174 - Online users after removal:", removedUser);
                
                if (removedUser) {
                    // Update online users in room
                    const roomUsers = getOnlineUsersInRoom(roomId);
                    io.to(roomId).emit('online_users', roomUsers);
                    
                    // Emit user_left event
                    io.to(roomId).emit('user_left', {
                        roomId,
                        username,
                        timestamp: new Date(),
                        totalParticipants: roomUsers.length
                    });
                    
                    console.log(`✅ ${username} left ${roomId}. Remaining online users:`, roomUsers);
                }
            } catch (error) {
                console.error('❌ Error leaving room:', error);
            }
        });

        // Logout handler
        socket.on('logout', async ({ username }) => {
            try {
                console.log(`👋 User logging out: ${username}`);
                
                // Find and update chat session
                const session = await chatBl.findChatSession(socket.id);
                
                if (session) {
                    const duration = Math.floor((new Date() - session.joinedAt) / 1000);
                    await chatBl.updateChatSession(session._id, duration);
                    console.log ("L-205 - Chat session updated for logout:", session);
                    console .log ("L-206 - duration:", duration);
                    console .log ("L-207 - session._id:", session._id);
                    const roomId = session.roomId;
                    
                    // Remove from online users
                    removeUserFromOnlineUsers(socket.id);
                    
                    // Update online users in room
                    const roomUsers = getOnlineUsersInRoom(roomId);
                    io.to(roomId).emit('online_users', roomUsers);
                    
                    console.log(`✅ ${username} logged out from ${roomId}`);
                }
                
                socket.disconnect(true);
            } catch (error) {
                console.error('❌ Error during logout:', error);
            }
        });

        // Disconnect handler
        socket.on('disconnect', async () => {
            try {
                console.log('🔌 Disconnect:', socket.id);
                
                // Find and update chat session
                const session = await chatBl.findChatSession(socket.id);
                console .log ("L-234 - Found session on disconnect:", session);
                if (session) {
                    const duration = Math.floor((new Date() - session.joinedAt) / 1000);
                    await chatBl.updateChatSession(session._id, duration);
                    console.log ("L-239 - Chat session updated for disconnect:", session);
                    console .log ("L-240 - duration:", duration);
                    console .log ("L-241 - session._id:", session._id);
                    
                    const roomId = session.roomId;
                    console.log ("L-242 - Room ID for disconnect:", roomId);
                    // Remove from online users
                    const removedUser = removeUserFromOnlineUsers(socket.id);
                    console .log ("L-245 - Online users after removal on disconnect:", removedUser);
                    if (removedUser) {
                        // Update online users in room
                        const roomUsers = getOnlineUsersInRoom(roomId);
                        io.to(roomId).emit('online_users', roomUsers);
                        
                        console.log(`✅ User disconnected from ${roomId}. Remaining:`, roomUsers);
                    }
                }
            } catch (error) {
                console.error('❌ Error during disconnect:', error);
            }
        });
    });
};

module.exports = { initializeSocketHandlers };

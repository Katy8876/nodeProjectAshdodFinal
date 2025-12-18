import React, { useState, useImperativeHandle, forwardRef, useEffect } from 'react' //
import { useDispatch } from 'react-redux'
import { incrementMessageCount, setMessageCount, userJoinedRoom, userLeftRoom } from '../store/store'
import { getMessagesByRoom } from '../utils/httpRequests'
import { MessageComp } from './MessageComp';
import '../styles/style.css'
import "../styles/chatcomp.css"
//import attachIcon from '../assets/react.svg' // Replace 'react.svg' with your image filename

export const ChatComp = forwardRef(({ socket, user }, ref) => {
    const dispatch = useDispatch()

    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState("");
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [currentRoom, setCurrentRoom] = useState(user.room);
    const [selectedImage, setSelectedImage] = useState(null);
    const fileInputRef = React.useRef(null);

    //RoomComp.jsx - מתודה לטעינת הודעות מחדר מסוים- נקראת מ 
    useImperativeHandle(ref, () => ({
        loadRoomMessages(roomId, loadedMessages) {
            
            // Format messages to match the component's expected format
            
            const formattedMessages = loadedMessages.map(msg => ({
                message: msg.message,
                username: msg.username,
                id: msg.socketId,
                image: msg.image, // Include image data
                time: msg.timeDetails || {
                    hour: new Date(msg.timestamp).getHours(),
                    minute: new Date(msg.timestamp).getMinutes()
                },
                messageId: msg._id
            }));
            
            setMessages(formattedMessages);
            setCurrentRoom(roomId);
            
            //  Redux מעדכן את ספירת ההודעות ב-
             dispatch(setMessageCount(roomId, loadedMessages.length));
        }
    })); // End of useImperativeHandle

    // טעינת הודעות מהטבלה שלי  בעת טעינת רכיב או שינוי חדר
    useEffect(() => {
        const loadInitialMessages = async () => {
            try {
                console.log("📂 Loading initial messages for room:", user.room);
                const data = await getMessagesByRoom(user.room); // Fetch messages from server
                console.log("📥 Received data from server:", data);
                
                if (Array.isArray(data)) {
                    //  Redux- לעדכן את ספירת ההודעות ב- 
                    dispatch(setMessageCount(user.room, data.length));
                    
                    if (data.length > 0) {
                        // Format messages to match the component's expected format
                        const formattedMessages = data.map(msg => {
                            const formatted = {
                                message: msg.message,
                                username: msg.username,
                                id: msg.socketId,
                                time: msg.timeDetails || {
                                    hour: new Date(msg.timestamp).getHours(),
                                    minute: new Date(msg.timestamp).getMinutes()
                                },
                                messageId: msg._id
                            };
                            
                            // Include image data if present
                            if (msg.image) {
                                formatted.image = msg.image;
                                console.log("📸 Loaded message with image:", msg.image.name);
                            }
                            
                            return formatted;
                        });
                        
                        setMessages(formattedMessages);
                        console.log('✅ Loaded initial messages:', formattedMessages.length);
                        
                        // סופר כמות התמונות בהודעות של המשתמשים שלי 
                        const imagesCount = formattedMessages.filter(m => m.image).length;
                        if (imagesCount > 0) {
                            console.log(`   └─ ${imagesCount} messages contain images`);
                        }
                    } else {
                        console.log('No messages to display');
                    }
                }
            } catch (error) {
                console.error('❌ Error loading initial messages:', error);
            }
        };

        if (user.room) {
            loadInitialMessages();
        }
    }, [user.room, user.timestamp]); // Load when room changes

    // Set up socket listener only once
    useEffect(() => {
        const handleReceiveMessage = (data) => {
            console.log("📥 Received message:", data);
            
            // Use time from server if available, otherwise use current time
            if (!data.time) {
                data.time = {
                    hour: new Date().getHours(),
                    minute: new Date().getMinutes()
                };
            }
            
            if (data.image) {
                console.log("📸 Message contains image:", {
                    name: data.image.name,
                    type: data.image.type,
                    dataLength: data.image.data ? data.image.data.length : 0,
                    dataPreview: data.image.data ? data.image.data.substring(0, 50) + '...' : 'NO DATA'
                });
            }
            
            // Add new message to the list
            setMessages(prevMessages => {
                const newMessages = [...prevMessages, data];
                console.log("💬 Total messages now:", newMessages.length);
                return newMessages;
            });            
            
            //  - מעדכן את ספירת ההודעות ב-רידקס
            dispatch(incrementMessageCount(user.room));
        };

        // Handle user joined event
        const handleUserJoined = (data) => {
            if (data && data.roomId && data.username) {
                // Dispatch to Redux
                dispatch(userJoinedRoom(data.roomId, data.username));
            }
        };

        // Handle user left event
        const handleUserLeft = (data) => {
            if (data && data.roomId && data.username) {
                // Dispatch to Redux
                dispatch(userLeftRoom(data.roomId, data.username));
            }
        };

        // Register the listeners
        //  מאזין לאירועי קבלת הודעה מהשרת
        socket.on("receive_message", handleReceiveMessage);
        socket.on("user_joined", handleUserJoined);
        socket.on("user_left", handleUserLeft);

        // Cleanup function to remove listeners when component unmounts
        //  מסיר את המאזינים לאירועים מהסוקט כאשר  מתנתקים מהקומפוננטה 
        return () => {
            socket.off("receive_message", handleReceiveMessage);
            socket.off("user_joined", handleUserJoined);
            socket.off("user_left", handleUserLeft);
        };
        }, [socket]); // Only re-run if socket changes

    // Emoji list
    const emojiList = ['😀', '😂', '😍', '🥰', '😊', '🤔', '👍', '❤️', '🔥', '🎉'];

    const addEmoji = (emoji) => {
        setMessage(message + emoji);
        setShowEmojiPicker(false);  //סוגר את תיבת הבחירה של  האימוגים
    };

    const toggleEmojiPicker = () => {   // on/off   מתג לבחירת האימוג'ים
        setShowEmojiPicker(!showEmojiPicker);
    };

    const handleImageSelect = (e) => {
         const file = e.target.files[0];
        if (file) {
            console.log("📎 File selected:", file.name, file.type, file.size, "bytes");
            
            // Check if file is an image
            if (!file.type.startsWith('image/')) {
                alert('Please select an image file');
                return;
            }
            
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('Image size should be less than 5MB');
                return;
            }
            
            // Convert to base64
            const reader = new FileReader(); // Create a FileReader to read the file
            reader.onloadend = () => {
                const imageData = {
                    data: reader.result,
                    name: file.name,
                    type: file.type
                };
                console.log("✅ Image converted to base64:", {
                    name: imageData.name,
                    type: imageData.type,
                    dataLength: imageData.data.length
                });
                setSelectedImage(imageData);
            };
            reader.onerror = (error) => {
                console.error("❌ Error reading file:", error);
                alert("Failed to read image file");
            };
            reader.readAsDataURL(file);
        } else {
            console.log("⚠️ No file selected");
        }
    }; // End of handleImageSelect

    const sendMessageBtn = () => {
        console.log("🚀 Send button clicked");
        console.log("   Current message:", message);
        console.log("   Selected image:", selectedImage);
        
        // התראה למשמש אם אין הודעה ו/או אין תמונה
        if (!message.trim() && !selectedImage) {
            console.log("⚠️ Cannot send: no message and no image");
            return alert("Please type a message or select an image");
        }
        
        // Store message before clearing
        const messageToSend = message.trim(); //
        
        // הכנת מבנה ההודעה שלי לשליחה לשרת
        const messageData = { 
            roomId: user.room,
            username: user.username,
            message: messageToSend,
            socketId: socket.id,
            time: {
                hour: new Date().getHours(),
                minute: new Date().getMinutes()
            }
        };
        
        // במקרה ונבחרה תמונה - מעדכן את מבנה ההודעה להוספת התמונה
        if (selectedImage) {
            messageData.image = {
                data: selectedImage.data,
                name: selectedImage.name,
                type: selectedImage.type
            };
            console.log("📤 Sending message with image:", {
                name: selectedImage.name,
                type: selectedImage.type,
                dataLength: selectedImage.data.length,
                preview: selectedImage.data.substring(0, 50) + '...'
            });
        } else {
            console.log("📤 Sending text-only message");
        }
        
        console.log("📡 Emitting send_message event to server");

        // Send message (server will broadcast to all, including sender)
        //server broadcasts לכל המשתמשים כולל השולח
        socket.emit("send_message", messageData);
        
        console.log("✅ Message sent to server, clearing inputs");
        
        // Clear input, image, and close emoji picker
        setMessage("");
        setSelectedImage(null);
        setShowEmojiPicker(false);
    }
    
    return (
        <div>            
            <h3>Chat Comp: {user.room}</h3>
            <div className="chat-comp-body" >
                {       // Display messages
                    messages.length > 0 ? (   
                        <>                       
                            {messages.map((msg, index) => {                            
                                return <MessageComp message={msg} key={index}
                                    style={
                                        // Check by username for loaded messages, or socket ID for real-time messages
                                        (msg.username === user.username || socket.id === msg.id) ? "mine" : "foreign"
                                    } />;
                            })}
                        </>
                    )
                        :
                        <h3>No messages yet</h3>
                }
            </div>
            <div className="chat-input-div" >
                {/* Attach/Plus Icon */}
                <button 
                    className="attach-btn" 
                    onClick={() => {
                        console.log("📎 Attach button clicked");
                        console.log("File input ref:", fileInputRef.current);
                        fileInputRef.current?.click();
                    }}
                    title="Attach image"
                >
                    
                    ➕
                </button>
                <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={(e) => {
                        console.log("📂 File input changed, files:", e.target.files);
                        handleImageSelect(e);
                    }}
                    accept="image/*"
                    style={{ display: 'none' }}
                />

                {/* תצוגת תמונה */}
                {selectedImage && (
                    <div className="image-preview">
                        <img src={selectedImage.data} alt="Preview" style={{ maxWidth: '100px', maxHeight: '100px' }} />
                        <button 
                            className="remove-image-btn"
                            onClick={() => {
                                console.log("🗑️ Removing selected image");
                                setSelectedImage(null);
                            }}
                        >
                            ×
                        </button>
                    </div>
                )}

                {/*  מראה את התמונה הנבחרת שהמשתמש שלי העלה  */}
                {selectedImage && (
                    <div style={{ 
                        position: 'fixed', 
                        top: '10px', 
                        right: '10px', 
                        background: 'green', 
                        color: 'white', 
                        padding: '10px',
                        borderRadius: '5px',
                        zIndex: 9999
                    }}>
                        ✅ Image Selected: {selectedImage.name}
                    </div>
                )}

                {/* Message Input Container */}
                <div className="message-input">
                    <input className='input-message'
                        type="text" 
                        placeholder="Type a message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}                               
                    />
                    
                    {/* Emoji Icon */}
                    <button 
                        className={`emoji-btn ${showEmojiPicker ? 'active' : ''}`}
                        onClick={toggleEmojiPicker}
                    >
                        😊
                    </button>

                    {/* Emoji Picker Dropdown */}
                    {showEmojiPicker && (
                        <div className="emoji-picker-dropdown" >
                            {emojiList.map((emoji, index) => (
                                <button 
                                    className="emoji-picker-btn"
                                    key={index}
                                    onClick={() => addEmoji(emoji)}
                                >
                                    {emoji}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Send Button */}
                <button 
                    className={`send-msg-btn ${(message.trim() || selectedImage) ? 'active' : 'inactive'}`}
                    onClick={sendMessageBtn}
                >
                    send
                    {/* Send Arrow Icon */}
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                    </svg>
                </button>
            </div>
        </div>
    )
});

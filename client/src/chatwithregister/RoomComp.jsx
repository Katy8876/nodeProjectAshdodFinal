import React, { useState, useRef, useEffect } from 'react'
import { io } from "socket.io-client"
import '../styles/RoomComp.css'
import { ChatComp } from './ChatComp'
import { ChatPartsComp } from './ChatPartsComp'
export const RoomComp = ({ func1 , userData }) => {
    console.log("RoomComp loaded-line 8", {userData});
    const [room, setRoom] = useState({ room: "", username: userData?.username || "" });  // Room ID and username
    const [isLoading, setIsLoading] = useState(false);     // Loading state for join button
    const [showChat, setShowChat] = useState(false);        // Whether to show chat components
    const [socket, setSocket] = useState(null);             // Socket instance
    const chatCompRef = useRef(null);                        // Ref to access ChatComp methods

    // בדיקת נתוני חדר שמורים בעת טעינת הקומפוננטה
    useEffect(() => {
        const savedRoomData = sessionStorage.getItem('currentRoom');    // sessionStorage - קריאת נתוני החדר מ- 
        if (savedRoomData && userData?.username && !showChat) {
            try {
                const parsedRoom = JSON.parse(savedRoomData);  //
                console.log('22 - Restoring room from sessionStorage: parsedRoom.room', parsedRoom.room );
                console.log('23 - Restoring room from sessionStorage: userData.username :', userData.username );
                
                // Automatically rejoin the room
                // Set room state  מקומי
                setRoom({ room: parsedRoom.room, username: userData.username });
                
                // Create socket connection                
                const newSocket = io("http://localhost:4000");
                setSocket(newSocket);   //שמירת הסוקט בסטייט המקומי 
                
                // Prepare room data
                const roomData = {
                    room: parsedRoom.room,          //localStorage
                    username: userData.username,     // from props  של הקומפוננטה 
                    timestamp: Date.now()            
                };
                
                // Emit join_room event with roomId
                newSocket.emit("join_room", {
                    roomId: parsedRoom.room,
                    username: userData.username
                });
                
                //   מעדכן את נתוני המשתמש בקומפוננטת האב ומציג את צ'אט
                func1(roomData);
                setShowChat(true);
            } catch (error) {
                console.error('Error restoring room:', error);
                sessionStorage.removeItem('currentRoom');
            }
        }
    }, []);  // Empty dependency array to run only once on mount //end useEffect
    
    const setRoomDetails = (e) => {
        setRoom({ ...room, [e.target.name]: e.target.value })
    };

    const handleLogout = () => {
        // Emit logout event to server before disconnecting
        if (socket && room.room) {
            socket.emit("logout", {
                username: userData?.username || room.username,
                room: room.room
            });
        }
        
        //   ניקוי נתוני המשתמש והחדר מהלוקל סטורג'
        sessionStorage.removeItem('userData');
        sessionStorage.removeItem('currentRoom');
        
        // התנתקות מהסוקט וטעינת הדף מחדש
        setTimeout(() => {
            if (socket) {
                socket.disconnect();   
            }
            // Reload the page to reset the app state
            window.location.reload();
        }, 100);
    };     //end handleLogout

    const joinRoom = () => {
        // אם אין שם משתמש ביוזרדאטה השתמש בשם המשתמש מהחדר הנוכחי 
        const username = userData?.username || room.username;
        
        if (room.room !== "" && username !== "") {
            setIsLoading(true);
            
            // Create socket connection
            const newSocket = io("http://localhost:4000");
            setSocket(newSocket);
            
            // Prepare room data with username from userData
            const roomData = {
                room: room.room,
                username: username,
                timestamp: Date.now()
            };
            // Emit join_room event with roomId
            newSocket.emit("join_room", {
                roomId: room.room,
                username: username
            });

            // שמירה נתוני החדר ב- sessionStorage
            sessionStorage.setItem('currentRoom', JSON.stringify({ room: room.room, username }));
            
            //מעדכן את נתוני המשתמש בקומפוננטת האב
            func1(roomData); //***** */ Update user data in parent -liffting state up  ******
             setTimeout(() => {
                setIsLoading(false);
                setShowChat(true);
            }, 1000);
            
        } else {
            alert("Please fill all the details")
        }
    }

    // אם הצ'אט מוצג ויש מספר סוקט
    if (showChat && socket) {
         return (
            <div>
                <h3>Room Comp: {room.room}</h3>
                {/* Navigation Bar in Chat */}
                {/* Emojipedia: https://emojipedia.org/      Unicode Emoji: https://unicode.org/emoji/charts/full-emoji-list.html  Windows: Press Win + . (period) to open emoji picker */}
                <nav className="room-comp-nav" style={{ marginBottom: '10px' }}>
                    <div className="room-comp-nav-div">
                        <div className="room-comp-logo">
                            <div className="user-display">
                                <span className="user-display-icon">👤</span>
                                <span>{userData?.username || room.username}</span>
                                {socket?.id && (
                                    <span className="user-display-socket">
                                        Socket: {socket.id.substring(0, 28)}...  // Show first 28 chars
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="room-comp-nav-list">
                            <button 
                                onClick={handleLogout}
                                className="logout-btn"
                            >
                                ⬅️ Logout  
                            </button>
                        </div>
                    </div>
                </nav>
                
                <div style={{display:"flex"}}>
                    <ChatComp 
                        socket={socket} 
                        user={room} 
                        ref={chatCompRef}
                    />
                    <ChatPartsComp 
                        socket={socket} 
                        user={{username: room.username, id: socket.id, room: room.room}}
                        onRoomSelect={(roomId, messages) => {
                            // Leave the current room
                            if (room.room !== roomId) {
                                socket.emit("leave_room", {    // Leave previous room
                                    username: room.username, 
                                    roomId: room.room 
                                });
                                
                                // Join the new room
                                const newRoomData = {
                                    room: roomId,
                                    username: room.username,
                                    timestamp: Date.now()
                                };
                                socket.emit("join_room", {
                                    roomId: roomId,
                                    username: room.username
                                });
                                
                                // Update room state
                                setRoom({ room: roomId, username: room.username });
                                 // Update sessionStorage
                                sessionStorage.setItem('currentRoom', JSON.stringify({ room: roomId, username: room.username }));
                                 // Update user data in parent  -****lifting state up *****
                                func1(newRoomData);
                             }
                            
                            // When a room is selected, pass messages to ChatComp
                            if (chatCompRef.current) {
                                chatCompRef.current.loadRoomMessages(roomId, messages);
                            }
                        }}
                    />
                </div>
            </div>
        );
    }
    // הצגת טופס הצטרפות לחדר
    return (
        <div>
            {/* Navigation Bar */}
            <nav className="room-comp-nav" >                
                <div className="room-comp-nav-div" >
                    {/* Logo and Title */}
                    
                    <div className="room-comp-logo" >
                       {/* Current User Display */}
                        <div className="user-display">
                            <span className="user-display-icon">👤👤</span>
                            <span>{userData?.username || 'Guest'}</span>
                        </div>
                        <div className="room-comp-logo-icon" >
                            💬 💬
                        </div>

                        <div>
                            <h1 > ChatApp</h1>
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <div className="room-comp-nav-list" >
                        <a style={{color: "white"}} href="#" >Rooms</a>
                        <a style={{color:"white"}}  href="#" >Rooms</a>
                        <a style={{color:"white"}}  href="#" >Rooms</a>
                        <a style={{color:"white"}}href="#" >About</a>

                        {/* Logout Button */}
                        <button 
                            onClick={handleLogout}
                            className="logout-btn"
                        >
                            ⬅️ Logout
                        </button>
                    </div>
                </div>
            </nav>
          
        <div   className="room-comp-div" >
        <h3>RoomComp</h3>

            {/* Main Content */}
            <div className="join-chat-room-div" >
                {/* Welcome Section */}
                <div className="join-chat-room-inner-div" >
                    <h2 > Join a Chat Room </h2>
                    <p>
                        Enter your details below to start chatting with others
                    </p>
                </div>

                {/* Join Room Card */}
                <div className="enter-room-div">
                    <h3 > Enter Chat Group </h3>

                    <div className="enter-room-inner-div" >
                        {/* Room Input */}
                        <div>
                            <label > Room Name/ID  </label>
                            <input 
                                type="text" 
                                placeholder="Enter room name or ID" 
                                name="room" 
                                value={room.room}
                                onChange={setRoomDetails}
                                className="room-input-focus"
                            />
                        </div>

                        {/* Join Button */}
                        <div >
                            <button 
                                onClick={joinRoom}
                                disabled={isLoading || !room.room.trim() || !room.username.trim()}
                                className={`join-room-btn ${isLoading ? 'loading' : ''}`}
                            >
                                {isLoading ? (
                                    <>
                                        <div className="loading-spinner"></div>
                                        Joining...
                                    </>
                                ) : (
                                    <>
                                        🚀 Join Room
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Username Input */}
                        <div>
                            <label > Username  </label>
                            <input 
                                type="text" 
                                placeholder="Enter your username" 
                                name="username" 
                                value={room.username}
                                readOnly
                                disabled
                                className="username-input-disabled"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
     </div>
    )
}

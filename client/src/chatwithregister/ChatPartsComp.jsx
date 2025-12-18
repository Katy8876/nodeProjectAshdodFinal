import React, { useState, useEffect } from 'react'
        //לשלוח פעולות //שליחת הודעות לRedux  // 
import { useDispatch, useSelector } from 'react-redux' //hooks של Redux

import { setCurrentRoom, fetchParticipantCount, userJoinedRoom,
         userLeftRoom, fetchAllRoomCounts, setMessageCount }   from '../store/store'

import { getRoomsByUsername, getRoomDetails, getMessagesByRoom,
         getRoomParticipantsList }      from '../utils/httpRequests'

import '../styles/chatpartscomp.css'

export const ChatPartsComp = ({ socket, user, onRoomSelect }) => {
    const dispatch = useDispatch()  //     Redux  פונקציה לשליחת פעולות ל
    const currentRoom = useSelector((state) => state.chat.currentRoom)  // החדר הנוכחי מתוך רידקס
    const participantCounts = useSelector((state) => state.chat.participantCounts) // סופר משתתפים מתוך רידקס
    const messageCounts = useSelector((state) => state.chat.messageCounts)  // ספירת הודעות מתוך רידקס
    
    const [users, setUsers] = useState([user])   // משתמשים בחדר ספייציפי
    const [rooms, setRooms] = useState([])       // רשימת החדרים של המשתמש
    const [activeTab, setActiveTab] = useState('rooms') // ברירת מחדל ללשונית 'חדרים' להצגת היסטוריית חדרים
    const [selectedRoom, setSelectedRoom] = useState(user.room)  // החדר הנבחר כרגע
    const [roomDetails, setRoomDetails] = useState({ roomCreatedAt: null, userJoinedAt: null })  // זמני יצירת החדר והצטרפות המשתמש
    const [expandedRoomParticipants, setExpandedRoomParticipants] = useState(null) // מעקב אחרי איזה חדר מציגים את המשתתפים
    const [userActivityNotification, setUserActivityNotification] = useState(null) // מעקב אחרי התראות הצטרפות/עזיבת משתמשים לאחרונה
    const [allParticipants, setAllParticipants] = useState({}) // roomId אחסון כל המשתתפים מהטבלה שלי לפי 
        
    // Redux - סופר משתמשים לחדר נוכחי  
    const currentRoomParticipants = participantCounts[currentRoom] || 0
    
    // פונקציה לאחזור החדרים של המשתמש
    const fetchUserRooms = async () => {
        try {
            // קריאה לשרת
            const data = await getRoomsByUsername(user.username)  //httpRequest.js  לקבלת החדרים של המשתמש
            if (Array.isArray(data)) {  //   data -  מוודא  שהמשתנה הוא  מערך
                // עדכון הסטייט המקומי עם החדרים
                setRooms(data)
            } else {
                console.error('📋 Expected array but got:', typeof data, data)  
                // עדכון הסטייט המקומי עם מערך ריק
                setRooms([]) // מערך ריק במקרה של טיפוס נתונים לא נכון
            }
        } catch (error) {
            console.error('📋 Error fetching rooms:', error.message)
            // עדכון הסטייט המקומי עם מערך ריק
            setRooms([]) // מערך ריק במקרה של שגיאה
        }
    }


    const fetchTotalParticipants = async (roomId = user.room) => {        
        //משתמש ברידקס לספור משתמשים בחדר  
        dispatch(fetchParticipantCount(roomId))
    }

    // פונקציה לאחזור פרטי חדר (זמני יצירה והצטרפות)
    const fetchRoomDetails = async (roomId = user.room) => {
        try {
            // קריאה לשרת
            console.log('Fetching room details for:', roomId, 'user:', user.username)
            const data = await getRoomDetails(roomId, user.username)
           
            if (data.success) {
                // עדכון הסטייט המקומי עם פרטי החדר
                setRoomDetails({
                    roomCreatedAt: data.roomCreatedAt,
                    userJoinedAt: data.userJoinedAt
                }) 
            }
        } catch (error) {
            console.error('Error fetching room details:', error)
        }
    }

    // מאזין לסוקט לאיתחול ראשוני 
    useEffect(() => {
        if (!socket) return;        
        // מאזין לסוקט למשתמשים מחוברים
        
        const handleOnlineUsers = (data) => {
            //מקבל את רשימת המשתמשים המחוברים מהשרת ומעדכן את הסטייט המקומי
            //const onlineUsers = []; socketHandler.js : מתוך הקובץ 
            if (Array.isArray(data)) {  // make sure that my  data is an array
                // עיצוב מחדש של המשתמשים למבנה הנתונים שלי
                // Server sends array of { socketId, username, roomId }
                const formattedUsers = data.map(u => ({  
                    username: u.username,
                    id: u.socketId,
                    roomId: u.roomId
                }));
                
                // וידוא שהמשתמש הנוכחי שלי קיים ברשימה
                const hasCurrentUser = formattedUsers.some(u => u.username === user.username);  //
                if (!hasCurrentUser && user.username) {  //if not exist in the array add it
                    formattedUsers.push({
                        username: user.username,
                        id: user.id,
                        roomId: user.room
                    });
                }
                // עדכון הסטייט המקומי עם המשתמשים המחוברים
                 setUsers(formattedUsers)  
            } else {
                console.error('👥 Expected array but got:', typeof data, data)
            }
        }

        // מאזין למספר המשתמשים שלי בחדר
        const handleParticipantCountUpdate = (data) => {
            if (data && data.roomId) {
                dispatch(fetchParticipantCount(data.roomId));
            }
        }
        
        //מאזין למספר  הודעות
        const handleMessageCountUpdate = (data) => {
            if (data && data.roomId && data.count !== undefined) {
                
                // מעדכן את רידקס עם ספירת הודעות החדשה
                dispatch(setMessageCount(data.roomId, data.count));                
                
                // מעדכנת את משתנה הסטייט המקומי במספר ההודעות לחדר 
                setRooms(prevRooms => 
                    prevRooms.map(room => 
                        room.roomId === data.roomId   //if roomId matches update the messagesCount
                            ? { ...room, messagesCount: data.count }   // Update message count
                            : room    // No change
                    )
                );                
            }
        }

        //   מאזין למשתמש שמצטרף לחדר 
        const handleUserJoined = (data) => {
            if (data && data.roomId && data.username) {  // - if data contains roomId and username אין שדות ריקים במידע 
                
                //  שליחת הפעולה לרידקס
                dispatch(userJoinedRoom(data.roomId, data.username)); 
                 
                //    (טוענת מחדש את כל ספירות החדרים מהטבלה שלי (כדי להבטיח דיוק
                dispatch(fetchAllRoomCounts(user.username));
                
                // Refresh/ render rooms list to update counts
                fetchUserRooms();  //   עדכון משתנה סביבה( מקומי שלי ) של החדרים ליוזר
                 
                // עדכון חיבור של חיבור משתמש
                setUserActivityNotification({
                    type: 'joined',
                    username: data.username,
                    roomId: data.roomId,
                    timestamp: Date.now()
                });
                
                // מחיקת הודעת חיבור משתמש +דיליי
                setTimeout(() => {
                    setUserActivityNotification(null);
                }, 3000);
            }
        }

        // מאזין הודעת לעזיבת משתמש מחדר
        const handleUserLeft = (data) => {
            if (data && data.roomId && data.username) {  //if data contains roomId and username
                //  שליחת הפעולה לרידקס
                dispatch(userLeftRoom(data.roomId, data.username));
  
                //  טעינת מחדש של כל ספירות החדרים מהטבלה שלי - דיוק ומניעת גליצים במידע המוצג 
                dispatch(fetchAllRoomCounts(user.username));ה
 
                // עדכון חיבור של חיבור משתמש
                setUserActivityNotification({
                    type: 'left',
                    username: data.username,
                    roomId: data.roomId,
                    timestamp: Date.now()
                });
                
                // מחיקת הודעת חיבור משתמש +דיליי
                setTimeout(() => {
                    setUserActivityNotification(null);
                }, 3000);
            }
        }
        
        // עדכון המאזינים לסוקט
        socket.on("online_users", handleOnlineUsers)        // קליינט מקבל  (הסוקט)   למשתמשים מחוברים
        socket.on("participant_count_update", handleParticipantCountUpdate) // user_left ו user_joined יינט מקבל  (הסוקט)   לספירת משתתפים כרגע מתעדכן ךא מהשרת שלי אלה מ ו
        socket.on("message_count_update", handleMessageCountUpdate)     // קליינט מקבל  (הסוקט)   מספר הודעות
        socket.on("user_joined", handleUserJoined)           // קליינט מקבל  (הסוקט)   למשתמש שהצטרף
        socket.on("user_left", handleUserLeft)              // קליינט מקבל  (הסוקט)   למשתמש שעזב

        //   משתמשים שהתחברו לחדר הנוכחי
        socket.emit("get_online_users", user.room)
        
        // עדכון החדר הנוכחי ברידקס
        dispatch(setCurrentRoom(user.room))
        
        //   /טוען את כל ספירות החדרים מהטבלה שלי בעת טעינת הקומפוננטה או רענון- רינדור
        dispatch(fetchAllRoomCounts(user.username))


        // פונקציה מקומית לאחזור החדרים של המשתמש
        fetchUserRooms()
        
        // משתמש ברידקס לספור משתמשים בחדר
        fetchTotalParticipants(user.room)
        
        // פונקציה מקומית לטיעינת  פרטי חדר
        fetchRoomDetails(user.room)
        
        // טעינה מחדש של החדרים מספר פעמים כדי לוודא שטבלה מתעדכנת 
        const timeoutId1 = setTimeout(() => {
            fetchUserRooms()
            fetchTotalParticipants(user.room)
            fetchRoomDetails(user.room)
        }, 500)
        
        const timeoutId2 = setTimeout(() => {
            fetchUserRooms()
        }, 1500)
        
        const timeoutId3 = setTimeout(() => {
            fetchUserRooms()
        }, 3000)

        // Cleanup
        return () => {
            socket.off("online_users", handleOnlineUsers)
            socket.off("participant_count_update", handleParticipantCountUpdate)
            socket.off("message_count_update", handleMessageCountUpdate)
            socket.off("user_joined", handleUserJoined)
            socket.off("user_left", handleUserLeft)
            clearTimeout(timeoutId1)
            clearTimeout(timeoutId2)
            clearTimeout(timeoutId3)
        }        
    }, [socket, user.room])  // Render if socket or user.room changes

    const handleRoomClick = async (roomId) => {
        setSelectedRoom(roomId)  // עדכון החדר הנבחר בסטייט המקומי

        // עדכוות החדר הנוכחי ברידקס
        console.log('Switching to room:', roomId);
        dispatch(setCurrentRoom(roomId))
         
        // בקשה למשתמשים מחוברים לחדר זה
        console.log('Requesting online users for room:', roomId)
        socket.emit("get_online_users", roomId)
         
        // משתמש ברידקס לספירת משתמשים בחדר
        dispatch(fetchParticipantCount(roomId))
  
        // פונקציה מקומית לטעינת  פרטי חדר 
        await fetchRoomDetails(roomId)
        
        // טעינת פרטי חדר כדי לקבל את זמן הצטרפות המשתמש - קריאה לשרת 
        try {
            // קריאה לשרת לקבלת פרטי חדר
            const detailsData = await getRoomDetails(roomId, user.username)
            
            if (detailsData.success) {
                // Fetch all messages for the room
                // קריאה לשרת לקבלת כל ההודעות בחדר
                const messagesData = await getMessagesByRoom(roomId)
                
                if (Array.isArray(messagesData) && onRoomSelect) {
                    // Pass the messages to parent component (ChatComp)
                    // קריאה לפונקציה מהקומפוננטה האב עם ההודעות
                     onRoomSelect(roomId, messagesData)
                }
            }
        } catch (error) {
            console.error('Error fetching messages:', error)
        }
    }

    const handleJoinNewRoom = () => {
        // שליחת הודעה לסוקט הנדלר - עזיבת חדר 
        if (socket && user.room) {
            socket.emit("leave_room", {
                roomId: user.room,
                username: user.username
            });
        }
        
        // Clear session storage
        sessionStorage.removeItem('currentRoom');
        
        // Reload page to go back to room selection
        window.location.reload();
    };

    return (
        <div>        
             <h3>Chat Parts Comp: {user.room}</h3>

        <div className="container-div" >            
            {/* Tab Navigation */}
            <div className="tab-container">
                <button 
                    onClick={() => {
                        // החלפה ללשונית משתתפים
                        setActiveTab('participants');
                        // Refresh count for current room when switching to tab
                        //  לספור משתתפים בחדר הנוכחי
                        if (currentRoom) {
                            // עדכון ספירת המשתתפים בחדר הנוכחי ברידקס
                            dispatch(fetchParticipantCount(currentRoom));
                        }
                    }}
                    className={`tab-button ${activeTab === 'participants' ? 'active' : 'inactive'}`}
                >                    
                    Participants ({currentRoomParticipants})
                    {/*/ הצגת התראה על הצטרפות/עזיבת משתמשים לאחרונה ממשתנה סביבה*/}
                    {userActivityNotification && userActivityNotification.roomId === currentRoom && (
                        <span className="user-activity-badge">
                            {userActivityNotification.type === 'joined' ? '🎉' : '👋'} {userActivityNotification.username}
                        </span>
                    )}
                </button>
                <button 
                    // החלפה ללשונית חדרים
                    onClick={() => setActiveTab('rooms')}
                    className={`tab-button ${activeTab === 'rooms' ? 'active' : 'inactive'}`}
                >
                    My Rooms ({rooms.length})
                </button>
            </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                
                <button 
                    // קריאה לפונקציה להצטרפות לחדר חדש - פונה לסוקט 
                    onClick={handleJoinNewRoom}
                    className="join-new-room-btn"
                    title="Join a different room"
                >
                    ➕ Join New Room
                </button>
            </div>

            {activeTab === 'participants' ? (
                <>
                <div className="group-div" >
                    <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>Room: {currentRoom}</div>
                    <div className="room-created-text">
                        🏠 Room Created: {roomDetails.roomCreatedAt ? new Date(roomDetails.roomCreatedAt).toLocaleString() : 'Loading...'}
                    </div>
                    <div className="room-joined-text">
                        {/* משתנה סביבה- זמן הצטרפות לחדר */}
                        🚪 I Joined: {roomDetails.roomCreatedAt ? new Date(roomDetails.roomCreatedAt).toLocaleString() : 'Loading...'}
                    </div>
                    <div className="room-online-text">Online Now: {users.length}</div>
                    <div className="room-total-text">Total Members: {currentRoomParticipants}</div>
                    <div className="room-socket-text">Socket: {user.id?.substring(0, 8)}...</div>
                </div>

                <div className="group-body-div">
                    {console.log('👥 Rendering participants tab - users.length:', users.length, 'users:', users)}
                    {
                        /* הצגת המשתתפים בחדר הנוכחי - משתנה סביבה */
                        users.length > 0 ?
                            users.map((user, index) => {
                                console.log('👥 Rendering user:', user);
                                return (
                                    <div className="header-div"
                                    key={index}>
                                    
                                    {/* Avatar */}
                                    <div className="avatar-div" >
                                        {user.username.charAt(0).toUpperCase()+user.username.charAt(4).toUpperCase()} {/*//- תו ראשון  ראשי תיבות של שם המשתמש*/}
                                    </div>
                                
                                {/* User Info */}
                                <div className="user-info-container-div" >
                                    <div className="user-info-div" >
                                        
                                        { `User Name: ${user.username}`}
                                
                                    </div>
                                        <div className="room-info-div" >
                                            
                                            {user.room && `Room Name: ${user.room}`}
                                        </div>
                                    </div>
                                    
                                    {/* Online Status */}
                                    <div className="online-status-div" >
                                        {""}                
                                    </div>                                
                                </div>
                                );
                            })
                                :
                            <div className="no-participants-div" >
                                No participants online
                            </div>
                    }
                </div>
            </>
            ) : (
            <>
                
                <div className="group-body-div">
                    {console.log('📋 Rendering rooms tab - rooms.length:', rooms.length, 'rooms:', rooms)}
                    {
                        rooms.length > 0 ?
                            rooms.map((room, index) => {
                                console.log('📋 Rendering room:', room);
                                return (
                                    <React.Fragment key={index}> {/* Using React.Fragment to wrap multiple elements  */  }
                                        <div 
                                            className={`header-div room-item ${selectedRoom === room.roomId ? 'selected' : 'unselected'}`}
                                        /* פונקציה מקומית שמעדכנת משתנה סטייט */
                                            onClick={() => handleRoomClick(room.roomId)}
                                        >
                                            {/* Room Icon */}
                                            <div className="avatar-div" >
                                                💬
                                            </div>
                                            
                                            {/* Room Info */}
                                            <div className="user-info-container-div" >
                                                <div className="room-info-div" >
                                                    Room: {room.roomId}
                                                </div>
                                                <div className="room-info-div" >
                                                    {/* מתעדכן מהסטור */}
                                                    Messages: {messageCounts[room.roomId] !== undefined ? messageCounts[room.roomId] : (room.messagesCount || 0)}
                                                </div>
                                                <div className="room-info-div" >
                                                    <button 
                                                        onClick={async (e) => {
                                                            e.stopPropagation();    
                                                            /* Toggle participant list display */
                                                            /* משתנה סביבה מקומי. */
                                                            if (expandedRoomParticipants === room.roomId) {
                                                                setExpandedRoomParticipants(null);
                                                            } else {
                                                                setExpandedRoomParticipants(room.roomId);
                                                                // קריאה לסוקט לקבלת משתמשים מחוברים לחדר זה
                                                                socket.emit("get_online_users", room.roomId);

                                                                // משתמש ברידקס לספור משתמשים בחדר
                                                                dispatch(fetchParticipantCount(room.roomId));
                                                                
                                                                // קריאה לשרת לאיסוף משתמשים מהטבלה שלי 
                                                                try {
                                                                    // קריאה לשרת
                                                                    const participants = await getRoomParticipantsList(room.roomId);
                                                                    console.log('Fetched participants from database:', participants);
                                                                    // עדכון משתנה סביבה מקומי עם המשתתפים
                                                                    setAllParticipants(prev => ({
                                                                        ...prev,
                                                                        [room.roomId]: participants
                                                                    }));
                                                                } catch (error) {
                                                                    console.error('Error fetching participants:', error);
                                                                }
                                                            }
                                                        }}
                                                        className="participant-btn"
                                                    >
                                                        {/* תצוגת הרחבה של משתתפי החדר
                                                        // משתנה סביבה 
                                                        // participantCounts מתוך רידקס*/}
                                                        {expandedRoomParticipants === room.roomId ? '▼' : '▶'} 👥 Participants: {participantCounts[room.roomId] || 0}
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            {/* Selected Indicator */}
                                            {selectedRoom === room.roomId && (
                                                <div className="selected-indicator">
                                                    ✓
                                                </div>
                                            )}
                                        </div>
                                        
                                        {/*   -תצוגה מתרחבת - משתנה סביבה - הצגת רשימת המשתתפים לחדר זה */}
                                        {expandedRoomParticipants === room.roomId && (
                                            <div className="expanded-participants-container">
                                                <p className="participants-header">
                                                  {/*   
                                                    array.from (new Set(users.filter(u => u.roomId === room.roomId)  // סינון משתמשים בחדר זה
                                                    .map(u => u.username)   // לקיחת שמות משתמש
                                                    new Set(...)            // הסרת כפילויות
                                                    Array.from(...)         // המרה למערך
                                                    .length        
                                                    // participantCounts[room.roomId] || 0  // ספירת משתתפים מתוך רידקס
                                                */}
                                                    Room: {room.roomId} | Online: {Array.from(new Set(users.filter(u => u.roomId === room.roomId).map(u => u.username))).length} | Total: {participantCounts[room.roomId] || 0}  
                                                </p>
                                                {(() => {
                                                    // טעינת משתנה סביבה מקומי עם המשתתפים מהטבלה שלי
                                                    const dbParticipants = allParticipants[room.roomId] || [];
                                                    // יצירת סט של שמות משתמשים  בחדר זה
                                                    const onlineUsernames = new Set(users.filter(u => u.roomId === room.roomId).map(u => u.username));
                                                    
                                                    return dbParticipants.length > 0 ? (
                                                        dbParticipants.map((participant, pIndex) => {
                                                            const isOnline = onlineUsernames.has(participant.username);
                                                            return (
                                                                <p key={pIndex} className="participant-item">
                                                                    <span className="participant-avatar" style={{
                                                                        background: isOnline ? '#4CAF50' : '#999'
                                                                    }}>
                                                                        {participant.username.charAt(0).toUpperCase()}  // תו ראשון של שם המשתמש- אות גדולה 
                                                                    </span>
                                                                    <span className="participant-username">{participant.username}</span>
                                                                    {isOnline && <span className="participant-online-indicator"></span>}
                                                                </p>
                                                            );
                                                        })
                                                    ) : (
                                                        <p className="no-participants-message">
                                                            Loading participants...
                                                        </p>
                                                    );
                                                })()}
                                            </div>
                                        )}
                                    </React.Fragment>
                                );
                            })
                        :
                            <div className="no-participants-div" >
                                No rooms joined yet (Click refresh or join a room)
                            </div>
                    }
                    </div>
                </>
            )}
        </div>
        </div>
    )
}

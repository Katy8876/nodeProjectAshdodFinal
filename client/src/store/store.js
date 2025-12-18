import { createStore, applyMiddleware } from 'redux';

// Action Types
const SET_CURRENT_ROOM = 'SET_CURRENT_ROOM';          //  החדר הנוכחי
const CLEAR_CURRENT_ROOM = 'CLEAR_CURRENT_ROOM';      // ניקוי החדר הנוכחי
const INCREMENT_MESSAGE_COUNT = 'INCREMENT_MESSAGE_COUNT';  // הגדלת ספירת ההודעות
const SET_MESSAGE_COUNT = 'SET_MESSAGE_COUNT';               //  מספר ההודעות
const SET_PARTICIPANT_COUNT = 'SET_PARTICIPANT_COUNT';       // מספר המשתתפים
const USER_JOINED_ROOM = 'USER_JOINED_ROOM';                 // משתמש הצטרף לחדר
const USER_LEFT_ROOM = 'USER_LEFT_ROOM';                     // משתמש עזב את החדר
const SET_ALL_ROOM_COUNTS = 'SET_ALL_ROOM_COUNTS';           //   כמות החדרים

// Action Creators
export const setCurrentRoom = (roomId) => {        //
    console.log('setCurrentRoom:', roomId);
    return { type: SET_CURRENT_ROOM, payload: roomId };
};

export const clearCurrentRoom = () => {
    console.log('clearCurrentRoom');
    return { type: CLEAR_CURRENT_ROOM };
};

export const incrementMessageCount = (roomId) => {
    console.log('incrementMessageCount:', roomId);
    return { type: INCREMENT_MESSAGE_COUNT, payload: roomId };
};

export const setMessageCount = (roomId, count) => {
    console.log('setMessageCount:', { roomId, count });
    return { type: SET_MESSAGE_COUNT, payload: { roomId, count } };
};

export const setParticipantCount = (roomId, count) => {
    console.log('setParticipantCount:', { roomId, count });
    return { type: SET_PARTICIPANT_COUNT, payload: { roomId, count } };
};

export const userJoinedRoom = (roomId, username) => {
    console.log('userJoinedRoom:', { roomId, username });
    return { type: USER_JOINED_ROOM, payload: { roomId, username } };
};

export const userLeftRoom = (roomId, username) => {
    console.log('userLeftRoom:', { roomId, username });
    return { type: USER_LEFT_ROOM, payload: { roomId, username } };
};

export const setAllRoomCounts = (roomCounts) => {
    console.log('setAllRoomCounts:', roomCounts);
    return { type: SET_ALL_ROOM_COUNTS, payload: roomCounts };
};

//  פונקציה אסינכרונית לקבלת ספירת המשתתפים
// ומעדכן את הסטור API בתוכה פונקציה שמבצעת קריאת
export const fetchParticipantCount = (roomId) => {
    return async (dispatch) => {
        try {
            
            const response = await fetch(`http://localhost:4000/api/room-participants/${roomId}`);
            const data = await response.json();
            console.log('👥 fetchParticipantCount for room:', roomId, 'response:', data);
            if (data.count !== undefined) {
                dispatch(setParticipantCount(roomId, data.count)); //   עדכון הסטור עם ספירת המשתתפים לחדר 
            }
        } catch (error) {
            console.error('Error fetching participant count:', error);
        }
    };
};

//פונקציה אסינכרונית לקבלת ספירת ההודעות ומעדכן את הסטור
export const fetchMessageCount = (roomId) => {

    return async (dispatch) => {
        try {
            const response = await fetch(`http://localhost:4000/api/messages/${roomId}`);  //  (chatRouter) קריאה לשרת לקבלת ההודעות של החדר  
            const data = await response.json();
            console.log('💬 fetchMessageCount for room:', roomId, 'response:', data);
            if (Array.isArray(data)) {
                dispatch(setMessageCount(roomId, data.length));  // עדכון הסטור עם ספירת ההודעות לחדר
            }
        } catch (error) {
            console.error('Error fetching message count:', error);
        }
    };
};

// פונקציה אסינכרונית לקבלת מספר החדרים למשתמש
export const fetchAllRoomCounts = (username) => {
    return async (dispatch) => {
        try {
            const response = await fetch(`http://localhost:4000/api/rooms-with-counts/${username}`);
            const data = await response.json();
            console.log('📊 fetchAllRoomCounts for user:', username, 'response:', data);
            if (Array.isArray(data)) {
                dispatch(setAllRoomCounts(data));  // עדכון הסטור עם ספירת המשתתפים וההודעות לכל החדרים של המשתמש
            }
        } catch (error) {
            console.error('Error fetching all room counts:', error);
        }
    };
};

// Initial State
const initialState = {
    
    chat: {
        currentRoom: null,                 // החדר הנוכחי
        participantCounts: {},             //מספר המשתתפים  
        messageCounts: {},                 // מספר ההודעות      
        recentJoins: []                    // מעקב אחרי הצטרפויות משתמש אחרון
    }
    
};

// Reducer
const rootReducer = (state = initialState, action) => {
    switch (action.type) {
        case SET_CURRENT_ROOM:
             return {
                ...state,
                chat: {
                    ...state.chat,
                    currentRoom: action.payload
                }
            };
        
        case CLEAR_CURRENT_ROOM:
            return {
                ...state,
                chat: {
                    ...state.chat,
                    currentRoom: null
                }
            };
        
        case INCREMENT_MESSAGE_COUNT:
            const roomId = action.payload;
            return {
                ...state,
                chat: {
                    ...state.chat,      
                    messageCounts: {
                        ...state.chat.messageCounts,   //
                        [roomId]: (state.chat.messageCounts[roomId] || 0) + 1    //
                    }
                }
            };
        
        case SET_MESSAGE_COUNT:
             return {
                ...state,
                chat: {
                    ...state.chat,     
                    messageCounts: {
                        ...state.chat.messageCounts,
                        [action.payload.roomId]: action.payload.count
                    }
                }
            };
        
        case SET_PARTICIPANT_COUNT:
            return {
                ...state,
                chat: {
                    ...state.chat,
                    participantCounts: {
                        ...state.chat.participantCounts,
                        [action.payload.roomId]: action.payload.count
                    }
                }
            };
        
        case USER_JOINED_ROOM:
             return {
                ...state,
                chat: {
                    ...state.chat,
                    recentJoins: [
                        ...state.chat.recentJoins,
                        {
                            roomId: action.payload.roomId,
                            username: action.payload.username,
                            timestamp: Date.now()
                        }
                    ].slice(-20) // Keep only last 20 joins
                }
            };
        
        case USER_LEFT_ROOM:
            return {
                ...state,
                chat: {
                    ...state.chat,
                    recentJoins: state.chat.recentJoins.filter(
                        join => !(join.roomId === action.payload.roomId && join.username === action.payload.username)
                    )
                }
            };
        
        case SET_ALL_ROOM_COUNTS:

            // Update participant and message counts for all rooms at once
            const newParticipantCounts = {};
            const newMessageCounts = {};
            action.payload.forEach(room => {
                newParticipantCounts[room.roomId] = room.participantsCount;
                newMessageCounts[room.roomId] = room.messagesCount;
            });
            return {
                ...state,
                chat: {
                    ...state.chat,
                    participantCounts: {
                        ...state.chat.participantCounts,
                        ...newParticipantCounts
                    },
                    messageCounts: {
                        ...state.chat.messageCounts,
                        ...newMessageCounts
                    }
                }
            };
        
        default:
            return state;
    }
};

// Middleware for async actions
/* `thunkMiddleware` is a middleware function that ****** enables Redux ******** to handle asynchronous actions.
It intercepts actions before they reach the reducer and allows you to dispatch functions
instead of plain objects. When an action is a function, `thunkMiddleware` will call that
function with `store.dispatch` and `store.getState` as arguments, allowing you to perform
  ******  asynchronous operations  ******* inside that function. This is commonly used for making API calls or
other side effects before dispatching the actual action objects to update the state in Redux. */

const thunkMiddleware = (store) => (next) => (action) => {
    if (typeof action === 'function') {
        return action(store.dispatch, store.getState);
    }
    return next(action);
};

export const store = createStore(rootReducer, applyMiddleware(thunkMiddleware));

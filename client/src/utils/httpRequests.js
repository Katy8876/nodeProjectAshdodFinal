import axios from 'axios';

const serverUrl = "http://localhost:4000";

// Generic GET request
export const getRequest = async (url) => {  
    try {
        let { data: response } = await axios.get(serverUrl + url, { //  
            withCredentials: true
        });
        return response;
    } catch (error) {
        console.error('GET request error:', error.message);
        throw error;
    }
};

// Generic POST request
export const postRequest = async (url, body) => {
 
    try {
        let { data: response } = await axios.post(serverUrl + url, body, {
            withCredentials: true // to include cookies in requests
        });
        return response;
    } catch (error) {
        console.error('POST request error:', error.message);
        throw error;
    }
};

// Get all messages in a room
export const getMessagesByRoom = async (roomId) => {
    return getRequest(`/api/messages/${roomId}`);
};

// Get all rooms for a user
export const getRoomsByUsername = async (username) => { 
    return getRequest(`/api/rooms/${username}`);
};

// Get participant count for a room
export const getRoomParticipants = async (roomId) => {    
    return getRequest(`/api/room-participants/${roomId}`);
};

// Get all participants list for a room
export const getRoomParticipantsList = async (roomId) => {   
    return getRequest(`/api/room-participants-list/${roomId}`);
};

// Get room details
export const getRoomDetails = async (roomId, username) => {
     return getRequest(`/api/room-details/${roomId}/${username}`);
};
const UserModel = require("../models/UsersModel");
const User = require('../models/User');


// Helper function to get local time (UTC+2 for Israel)
const getLocalDate = () => {
    const now = new Date();
    now.setHours(now.getHours() + 2);
    console.log("usersBl- 9  Local Date:", now);
    return now;
};

const getAllUsers = () => {
    try {
        console.log("usersBl- 16  Getting all users from DB");
        return UserModel.find({});
    } catch (error) {
        return "Error reading Data from DB: "
         + error.message
    }
}

// מוצא משתמש ומעדכן או יוצר  אם לא קיים
const findOneUserAndUpdate = async (username, socketid) => {
    try {
        console.log("usersBl- 26  Updating user:", username, socketid);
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
        console.error("Error updating user:", error);
        throw error;
    }
}

const deleteUser = async (userId) => {
    try {
        let user = await UserModel.findOne({ userId });
        if (user) {
            await UserModel.findOneAndDelete({ userId });
            console.log("usersBl- 47  Deleted user:", userId);
            return "User " + userId + " deleted!";
        } else {
            return "User Not Found! can not delete!";
        }
    } catch (error) {
        return error.message;
    }
}

module.exports = {
    deleteUser,
    getAllUsers,
    findOneUserAndUpdate
}

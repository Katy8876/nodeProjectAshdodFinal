const UserModel = require("../models/UsersModel");

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

/*{
    "username":"u1",
    "password": "111",
    "firstname": "f1",
    "lastname":"l1",
    "age":"11",
    "email": "katy.cherninsky.1@gmail.com",
    "userId": 1  // to change to dynmic id
} */

const register = async (userData) => {
    console.log("authBl-21 Register called with userData:", userData);
    try {
        let user = await UserModel.findOne(
            { username: userData.username });
 
         if (user) return "user already exist!"
        try {
            userData.password = await bcrypt.hash(userData.password, 10);
            try {
                let newUserDocument = new UserModel(userData);
                await newUserDocument.save();
                return "User Created!"
            } catch (error) {
                return error.message
            }
        } catch (error) {
            return error.message
        }
    } catch (error) {
        return error.message
    }
}


/*{
    "username":"u1",
    "password": "111"
} */

const login = async (userData) => {

    console.log('authBl-46 Login called with userData:', userData);
    let { username, password } = userData;
    console.log("authBl-47 ", userData);
    console.log("authBl-48 ", userData);
    console.log("authBl-49 ", userData);

    if (!username || !password) return "missing credentials!"
    try {
        let user = await UserModel.findOne({ username });
        console.log("authBl-54 ", user);
        if (!user) return "User Not Found!";
        let passVer = await bcrypt.compare(password, user.password);
        if (!passVer) return "Invalid Password!";
        try {
            console.log("authBl-59 ", "Generating token");
            return {
                token: jwt.sign(
                    {
                        username
                    },
                    process.env.SECRET_TOKEN_KEY,
                    {
                        expiresIn: "2h"
                    }
                ),
                userId: user._id
            }
        } catch (error) {
            console.log("authBl-73 ", error.message);
            return error.message
        }
    } catch (error) {
        console.log("authBl-77 ", error.message);
        return error.message
    }
}
module.exports = {
    register,
    login
}
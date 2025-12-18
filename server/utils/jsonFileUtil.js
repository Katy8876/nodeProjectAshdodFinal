const jfile = require("jsonfile");
const authBl = require("../bl`s/authBl")

//CRUD -> CREATE , READ , UPDATE , DELETE

const usersPath = "C:/Fullstack Ashdod/FULLSTACKFINAL/101225_1/ChatApp/server/data/users.json";
const getData = async () => {
    let data = await jfile.readFile(usersPath);
    console.log("jsonFileUtil- 8 Data read from file:", data);
    return data
}

const getUserTime=async() => {
    let data = await jfile.readFile(usersPath);
    let time=data.map(x => x.timeStamp);
    
    
    let first = new Date(time[0]);
    let last = new Date(time[time.length - 1]);

    // הפרש במילישניות
    let diffMs = last - first;

    // הפרש בדקות
    let diffMinutes = diffMs / (1000 * 60);

    if (data.length <= 10) {
        console.log("you have less then 10 Activities in the last 24 hours")
        console.log("you have  ",data.length,"  activities in the last 24 hours")
    }else{
        console.log("you have more then 10 Activities in the last 24 hours")
        console.log("you have  ",data.length,"  activities in the last 24 hours")
        console.log("the system will log you out ")
        let userData ={
            "username":"u1",
            "password": "111"
        }
        let response = await authBl.logout(userData);
    }

    console.log("jFile DATA ",time);
    timeLength=(time[time.length-1])-(time[0]);
    console.log(" 43 jFile DATA length  ",timeLength);
    return time
}


const getDataById = async (id) => {
    let data = await jfile.readFile(usersPath);
    if(data.length>0){
        let user = data.filter(x => x.userId == id)    
        if (user) {
            console.log ("jsonFileUtil- 53 Data read from file by ID:", user);
            return user;
        } else {
            return "Sorry the user was not found! please check the provided ID :-)"
        }
     }else{
            return "Sorry there are no activities for this User :-)"

     }
}


// JSON  שמירת משתמש חדש בקובץ 

const saveData = async (newUser) => {
    let data = await getData();
    if(data.length>0){
         //data is an array of all the users , casted from json to object with jfile abilities
        newUser.id = data[data.length - 1].id + 1;

        data.push(newUser);
        console.log("jsonFileUtil- 71 New user added:", newUser);

        try{
            await jfile.writeFile(usersPath, data);

            return "New User Saved!";
        }catch(error){

            return  "cant write to the file !"+error.message;
        }
    }else{

        newUser.id=1;

        data=[newUser];
        try{
            await jfile.writeFile(usersPath, data);
            console.log ("jsonFileUtil- 88 New user added to empty file:", newUser);

            return "New activity Saved!";
        }catch(error){
 
            return  "cant write to the file !"+error.message;
        }

    }
}

// JSON  קבלת המשתמש האחרון שנוסף לקובץ
const getLastUser = async () => {
    let data = await jfile.readFile(usersPath);
    let user = data.find(x => x.id == data.length);
    if (user) {
        console.log ("jsonFileUtil- 103 Last User read from file :", user);
        return user;
    } else {
        return "Sorry the Last User was not found  :-)"
    }
}


module.exports = {
    getData,
   getDataById,
    saveData,
    getLastUser,
    getUserTime
}
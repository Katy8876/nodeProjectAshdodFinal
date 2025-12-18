
const connectDB = async () => {
  try {
    await require("mongoose").connect(process.env.CONNECTION_STRING)
    console.log("Connected to katys chat DB");
  } catch (error) {
    console.log("Could not connect to DB", error.message);
   }
};

module.exports = connectDB;

//CONNECTION_STRING="mongodb://localhost:27017/ashdod_fullstack_project"

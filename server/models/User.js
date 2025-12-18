const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    "username": {
        type: String,
        require: true,
        unique: true
    },
    "password": {
        type: String,
        require: true,
    },
    "firstname": {
        type: String,
        require: true,
     },
    "lastname": {
        type: String,
        require: true,
    },
    "age": {
        type: Number,
        require: true,
    },
    "email": {
        type: String,
        require: true,
        unique : true
    },
    "userId": {
        type: Number,    
    },
    "socketId": {
        type: String,
        required: true
    },
    "joinedAt": {
        type: Date,
        default: Date.now
    },
    "lastActive": {
        type: Date,
        default: Date.now
    }
}, 
  {
    timestamps: true
   }, {
    versionKey: false
   });

module.exports = mongoose.model('User', userSchema);

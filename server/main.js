const express = require('express');
const session = require('express-session');
const mongoStore = require('connect-mongo');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

// Import configurations
require("dotenv").config();
require("./configs/connectDB")();

// Import routers

const authRouter = require("./routers/authRouter");
const usersRouter = require("./routers/usersRouter");
const chatRouter = require("./routers/chatRouter");

const roomsRouter = require("./routers/roomsRouter");
const messagesRouter = require("./routers/messagesRouter");
const sessionRouter = require("./routers/sessionRouter");

console.log("main server22 Routers imported successfully.");
// Import socket handler
const { initializeSocketHandlers } = require('./utils/socketHandler');

console.log("main server26 Socket handler imported successfully.");
// Create Express app and HTTP server
const app = express();
const server = http.createServer(app);
console.log("🚀 main server 30 Express app and HTTP server created.");

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
console.log("🚀 main server 36 CORS middleware configured.");

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));  // to support URL-encoded bodies

console.log("🚀 main server 42 app.use(express.urlencoded.");

// Session configuration
console .log("🚀 main server 45 Setting up session middleware.");
app.use(session({
    secret: "SHH_SECTER_COOKIE_KEY",
    resave: false,
    saveUninitialized: false,
    name: "myCookie",
    store: mongoStore.create({
        mongoUrl: process.env.CONNECTION_STRING,
        collectionName: "sessions",
        ttl: 60 * 60
    }),
    cookie: {
        maxAge: 1000 * 60 * 30
    },
    rolling: true
}));

// Test endpoint
console .log("🚀 main server 64 Setting up test endpoint.");
app.get('/api/test', (req, res) => {
    res.json({ message: 'API is working!' });
});

// Mount routers
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api', chatRouter);

console .log("🚀 main server 73 Routers mounted successfully.");

//app.use('/api/rooms', roomsRouter);
//app.use('/api/messages', messagesRouter);
//app.use('/api/session', sessionRouter);


// Socket.io setup
console .log("🚀 main server 81 Setting up Socket.io.");
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    },
    maxHttpBufferSize: 50e6 // 50 MB limit for socket messages (for images)
});

// Initialize Socket.io handlers
console .log("🚀 main server 91 Initializing Socket.io handlers.");
initializeSocketHandlers(io);

// Start server
const PORT = process.env.PORT || 4000;
console .log("🚀 main server 97 Starting server on port", PORT);
server.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});

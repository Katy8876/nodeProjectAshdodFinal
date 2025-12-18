# ChatApp - אפליקציית צ'אט בזמן אמת 💬

## תיאור הפרויקט
אפליקציית צ'אט בזמן אמת עם ניהול חדרי שיחה, מערכת אימות משתמשים, ותמיכה בריבוי משתמשים בו-זמנית. הפרויקט בנוי באמצעות ארכיטקטורת Client-Server מלאה עם תקשורת WebSocket.

## טכנולוגיות מרכזיות 🛠️

### צד שרת (Server)
- **Node.js** - סביבת ריצה לצד השרת
- **Express.js** - Framework לבניית API
- **MongoDB + Mongoose** - מסד נתונים NoSQL ו-ODM
- **Socket.IO** - תקשורת בזמן אמת (WebSocket)
- **JWT (JSON Web Tokens)** - אימות והרשאות
- **bcrypt** - הצפנת סיסמאות
- **express-session + connect-mongo** - ניהול sessions

### צד לקוח (Client)
- **React 19** - ספרייה לבניית ממשק משתמש
- **Redux** - ניהול state גלובלי
- **Vite** - כלי build מהיר
- **Socket.IO Client** - תקשורת בזמן אמת
- **Axios** - בקשות HTTP
- **React Router** - ניווט בין דפים

---

## מבנה הפרויקט 📁

```
ChatApp/
│
├── client/                          # צד הלקוח (Frontend)
│   ├── index.html                   # דף HTML ראשי
│   ├── package.json                 # תלויות ותצורת הפרויקט
│   └── src/
│       ├── App.jsx                  # קומפוננטת App ראשית
│       ├── App.css                  # עיצוב App
│       ├── main.jsx                 # נקודת כניסה לאפליקציה
│       ├── index.css                # עיצוב גלובלי
│       │
│       ├── chatwithregister/        # קומפוננטות לצ'אט והרשמה
│       │   ├── ChatComp.jsx         # קומפוננטת הצ'אט הראשית
│       │   ├── ChatPartsComp.jsx    # חלקים של הצ'אט (רשימת חדרים ומשתמשים)
│       │   ├── LoginComp.jsx        # קומפוננטת התחברות
│       │   ├── MessageComp.jsx      # תצוגת הודעה בודדת
│       │   ├── RegisterComp.jsx     # קומפוננטת הרשמה
│       │   └── RoomComp.jsx         # קומפוננטת חדר שיחה
│       │
│       ├── store/                   # ניהול State גלובלי
│       │   └── store.js             # תצורת Redux Store
│       │
│       ├── styles/                  # קבצי CSS
│       │   ├── chatcomp.css
│       │   ├── chatpartscomp.css
│       │   ├── messagecomp.css
│       │   ├── registercomp.css
│       │   ├── roomcomp.css
│       │   └── Style.css
│       │
│       └── utils/                   # פונקציות עזר
│           └── httpRequests.js      # פונקציות לבקשות HTTP
│
└── server/                          # צד השרת (Backend)
    ├── main.js                      # נקודת כניסה לשרת
    ├── package.json                 # תלויות ותצורת הפרויקט
    │
    ├── bl's/                        # Business Logic (לוגיקה עסקית)
    │   ├── allBls.js                # ייצוא כלל הלוגיקות
    │   ├── authBl.js                # לוגיקת אימות
    │   ├── chatBl.js                # לוגיקת הצ'אט
    │   └── usersBl.js               # לוגיקת ניהול משתמשים
    │
    ├── configs/                     # תצורות
    │   └── connectDB.js             # חיבור למסד הנתונים MongoDB
    │
    ├── data/                        # נתונים מקומיים
    │   └── users.json               # קובץ JSON למשתמשים (backup/testing)
    │
    ├── models/                      # מודלים של MongoDB (Schemas)
    │   ├── ChatSession.js           # מודל session של צ'אט
    │   ├── Message.js               # מודל הודעה
    │   ├── Room.js                  # מודל חדר שיחה
    │   ├── SessionLogModel.js       # מודל לוג sessions
    │   ├── User.js                  # מודל משתמש
    │   └── UsersModel.js            # מודל משתמשים (נוסף)
    │
    ├── routers/                     # נתיבי API (Routes)
    │   ├── authRouter.js            # נתיבי אימות (login, register)
    │   ├── chatRouter.js            # נתיבי צ'אט
    │   ├── messagesRouter.js        # נתיבי הודעות
    │   ├── roomsRouter.js           # נתיבי חדרי שיחה
    │   ├── sessionRouter.js         # נתיבי ניהול sessions
    │   └── usersRouter.js           # נתיבי משתמשים
    │
    └── utils/                       # כלי עזר
        ├── jsonFileUtil.js          # עבודה עם קבצי JSON
        ├── socketHandler.js         # טיפול באירועי Socket.IO
        └── verifyToken.js           # אימות JWT tokens
```

---

## הסבר מפורט על צד השרת (Server) 🖥️

### 1. **main.js** - נקודת הכניסה לשרת
קובץ זה מאתחל את השרת Express ומגדיר את כל ה-middleware והנתיבים:

- **יצירת שרת HTTP** עם Express
- **הגדרת CORS** לאפשר בקשות מצד הלקוח
- **ניהול Sessions** עם MongoDB Store
- **אתחול Socket.IO** לתקשורת בזמן אמת
- **חיבור לכל הנתיבים** (routers)
- **האזנה לפורט 3000**

#### תהליך עבודה:
```
1. יצירת Express app
2. הגדרת middleware (CORS, JSON parsing, Sessions)
3. חיבור לנתיבים (Routes)
4. אתחול Socket.IO
5. הפעלת השרת על פורט 3000
```

---

### 2. **configs/connectDB.js** - חיבור למסד נתונים
מחבר את האפליקציה למסד נתונים MongoDB באמצעות Mongoose:
- קורא את מחרוזת החיבור מ-`.env`
- מתחבר ל-MongoDB
- מדפיס הודעות הצלחה/כישלון

---

### 3. **models/** - מודלים (Schemas)

#### **User.js**
מגדיר את מבנה המשתמש במסד הנתונים:
```javascript
{
  username: String (ייחודי),
  password: String (מוצפן),
  firstname: String,
  lastname: String,
  age: Number,
  email: String (ייחודי),
  userId: String
}
```

#### **Room.js**
מגדיר את מבנה חדר השיחה:
```javascript
{
  roomName: String,
  createdBy: ObjectId (הפניה למשתמש),
  participants: [ObjectId],
  createdAt: Date
}
```

#### **Message.js**
מגדיר את מבנה ההודעה:
```javascript
{
  roomId: ObjectId,
  username: String,
  content: String,
  timestamp: Date
}
```

#### **ChatSession.js & SessionLogModel.js**
מנהלים sessions של משתמשים ולוגים של פעילות.

---

### 4. **routers/** - נתיבי API

#### **authRouter.js**
מטפל באימות משתמשים:
- `POST /register` - רישום משתמש חדש
- `POST /login` - התחברות משתמש
- `POST /logout` - התנתקות משתמש

#### **roomsRouter.js**
מנהל חדרי שיחה:
- `GET /rooms` - קבלת כל החדרים
- `POST /rooms` - יצירת חדר חדש
- `DELETE /rooms/:id` - מחיקת חדר

#### **messagesRouter.js**
מנהל הודעות:
- `GET /messages/:roomId` - קבלת כל ההודעות של חדר מסוים
- `POST /messages` - שליחת הודעה חדשה

#### **usersRouter.js**
מנהל משתמשים:
- `GET /users` - קבלת כל המשתמשים
- `GET /users/:id` - קבלת משתמש ספציפי
- `PUT /users/:id` - עדכון משתמש

#### **sessionRouter.js**
מנהל sessions:
- מעקב אחר משתמשים מחוברים
- ניהול זמני התחברות והתנתקות

---

### 5. **bl's/** - Business Logic (לוגיקה עסקית)

#### **authBl.js**
- אימות משתמשים
- הצפנת סיסמאות עם bcrypt
- יצירת JWT tokens
- בדיקת תקינות נתונים

#### **chatBl.js**
- לוגיקה לשליחת והודעות
- ניהול חדרי שיחה
- עדכון מצב משתמשים online/offline

#### **usersBl.js**
- CRUD למשתמשים
- חיפוש משתמשים
- עדכון פרופילים

---

### 6. **utils/** - כלי עזר

#### **socketHandler.js** - הלב של התקשורת בזמן אמת
מנהל את כל אירועי Socket.IO:

**מבנה נתונים:**
```javascript
onlineUsers = [
  { socketId, username, roomId }
]
```

**אירועים מרכזיים:**

1. **connection** - כאשר משתמש מתחבר
2. **join_room** - כאשר משתמש נכנס לחדר
   - מעדכן את רשימת המשתמשים המחוברים
   - שולח עדכון לכל המשתתפים בחדר
   
3. **send_message** - כאשר נשלחת הודעה
   - שומר את ההודעה במסד הנתונים
   - משדר את ההודעה לכל המשתתפים בחדר
   
4. **leave_room** - כאשר משתמש עוזב חדר
   - מעדכן את רשימת המשתמשים
   - מודיע לאחרים על היציאה
   
5. **disconnect** - כאשר משתמש מתנתק
   - מסיר את המשתמש מכל החדרים
   - מעדכן סטטוס

**פונקציות עזר:**
- `getOnlineUsersInRoom(roomId)` - מחזיר משתמשים מחוברים בחדר ספציפי
- `addOrUpdateOnlineUser()` - מוסיף/מעדכן משתמש ברשימה
- `removeUserFromOnlineUsers()` - מסיר משתמש

#### **verifyToken.js**
Middleware לאימות JWT tokens:
- בודק תקינות token
- מחלץ פרטי משתמש
- מאפשר/חוסם גישה לנתיבים מוגנים

#### **jsonFileUtil.js**
פונקציות לקריאה וכתיבה מקבצי JSON (לצורכי testing/backup).

---

## הסבר מפורט על צד הלקוח (Client) 💻

### 1. **main.jsx** - נקודת הכניסה
- מייבא את React ו-ReactDOM
- מעטף את האפליקציה ב-Provider של Redux
- מרנדר את App לתוך ה-DOM

---

### 2. **App.jsx** - קומפוננטה ראשית
האפליקציה הראשית שמנהלת:
- state של המשתמש המחובר
- חיבור ל-Socket.IO
- ניתוב לקומפוננטות שונות

**תהליך עבודה:**
```
1. המשתמש נרשם/מתחבר דרך RegisterComp
2. המשתמש נשמר ב-state
3. Socket מתחבר ושולח join_room
4. המשתמש מועבר לממשק הצ'אט
```

---

### 3. **store/store.js** - Redux Store

#### **State Structure:**
```javascript
{
  currentRoom: null,              // החדר הנוכחי
  rooms: {                        // מידע על כל החדרים
    [roomId]: {
      messageCount: 0,            // מספר הודעות
      participantCount: 0,        // מספר משתתפים
      participants: []            // רשימת משתתפים
    }
  }
}
```

#### **Actions (פעולות):**
- `setCurrentRoom` - הגדרת חדר נוכחי
- `clearCurrentRoom` - ניקוי חדר נוכחי
- `incrementMessageCount` - הוספת הודעה למונה
- `setMessageCount` - הגדרת מספר הודעות
- `setParticipantCount` - הגדרת מספר משתתפים
- `userJoinedRoom` - משתמש הצטרף
- `userLeftRoom` - משתמש עזב
- `setAllRoomCounts` - עדכון כל המונים

#### **Reducer:**
מעדכן את ה-state בהתאם ל-actions שנשלחות.

---

### 4. **chatwithregister/** - קומפוננטות

#### **RegisterComp.jsx**
מנהל את תהליך הרשמה/התחברות:
- טפסים להרשמה והתחברות
- בדיקת תקינות נתונים
- שליחת בקשות לשרת
- עדכון state של המשתמש

**תהליך הרשמה:**
```
1. משתמש ממלא טופס
2. נשלחת בקשת POST ל-/register
3. השרת יוצר משתמש חדש (עם סיסמה מוצפנת)
4. מוחזר JWT token
5. הקומפוננטה מעדכנת את state
```

#### **ChatComp.jsx**
הקומפוננטה המרכזית של הצ'אט:
- מציגה את רשימת החדרים
- מציגה את החדר הנוכחי והודעותיו
- מנהלת את חיבור Socket.IO
- מאזינה לאירועי socket

**Socket Events שמאזינים להם:**
- `room_list` - עדכון רשימת חדרים
- `receive_message` - קבלת הודעה חדשה
- `user_joined` - משתמש הצטרף
- `user_left` - משתמש עזב
- `room_users` - עדכון רשימת משתמשים בחדר

#### **RoomComp.jsx**
מציג חדר שיחה בודד:
- שם החדר
- מספר משתתפים
- מספר הודעות
- אפשרות להיכנס לחדר

**פעולות:**
- לחיצה על חדר → `socket.emit('join_room')`
- עדכון ב-Redux Store

#### **MessageComp.jsx**
מציג הודעה בודדת:
- שם המשתמש
- תוכן ההודעה
- זמן שליחה
- עיצוב שונה למשתמש הנוכחי

#### **ChatPartsComp.jsx**
מציג חלקים נוספים:
- רשימת משתמשים מחוברים בחדר
- אפשרות ליצירת חדר חדש
- רשימת כל החדרים הזמינים

---

### 5. **utils/httpRequests.js** - בקשות HTTP

פונקציות לתקשורת עם השרת:
```javascript
// דוגמאות
export const register = (userData) => {
  return axios.post('http://localhost:3000/register', userData);
}

export const login = (credentials) => {
  return axios.post('http://localhost:3000/login', credentials);
}

export const getRooms = () => {
  return axios.get('http://localhost:3000/rooms');
}

export const getMessages = (roomId) => {
  return axios.get(`http://localhost:3000/messages/${roomId}`);
}
```

---

## תהליך עבודה של האפליקציה 🔄

### 1. הרשמה והתחברות
```
Client                          Server                      Database
  |                               |                             |
  |-- POST /register ------------>|                             |
  |                               |-- Save user --------------->|
  |                               |<-- User saved --------------|
  |<-- JWT token + user data -----|                             |
  |                               |                             |
```

### 2. הצטרפות לחדר
```
Client                          Socket.IO                    Server
  |                               |                             |
  |-- emit('join_room') --------->|                             |
  |                               |-- Update online users ----->|
  |                               |<-- Room data ---------------|
  |<-- emit('room_users') --------|                             |
  |<-- emit('user_joined') -------|                             |
  |                               |                             |
```

### 3. שליחת הודעה
```
Client                          Socket.IO                    Database
  |                               |                             |
  |-- emit('send_message') ------>|                             |
  |                               |-- Save message ------------>|
  |                               |<-- Message saved -----------|
  |<-- emit('receive_message') ---|                             |
  |  (broadcast to all in room)   |                             |
```

### 4. יציאה מחדר
```
Client                          Socket.IO                    Server
  |                               |                             |
  |-- emit('leave_room') -------->|                             |
  |                               |-- Remove from online list ->|
  |<-- emit('user_left') ---------|                             |
  |  (to all users in room)       |                             |
```

---

## הגדרות הרצה 🚀

### דרישות מקדימות
```bash
# Node.js (גרסה 14 ומעלה)
# MongoDB (מותקן ורץ לוקאלית או בענן)
# npm או yarn
```

### התקנה

#### 1. שכפול הפרויקט
```bash
cd ChatApp
```

#### 2. הגדרת השרת
```bash
cd server
npm install
```

צור קובץ `.env` בתיקיית server:
```env
MONGO_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=your_secret_key_here
PORT=3000
```

#### 3. הגדרת הלקוח
```bash
cd ../client
npm install
```

---

### הרצת האפליקציה

#### שרת
```bash
cd server
npm start
# השרת ירוץ על http://localhost:3000
```

#### לקוח
```bash
cd client
npm run dev
# האפליקציה תרוץ על http://localhost:5173
```

---

## תכונות מרכזיות ⭐

### אבטחה 🔒
- **הצפנת סיסמאות** עם bcrypt
- **JWT Authentication** לאימות
- **Session Management** עם MongoDB
- **CORS Protection** להגנה על המשאבים

### תקשורת בזמן אמת 💬
- **Socket.IO** לתקשורת דו-כיוונית
- **עדכונים מיידיים** של הודעות
- **מעקב אחר משתמשים מחוברים**
- **התראות על הצטרפות/עזיבה**

### ניהול State 📊
- **Redux** לניהול state גלובלי
- **Actions ו-Reducers** לעדכונים מסודרים
- **Real-time synchronization** עם השרת

### ממשק משתמש 🎨
- **רספונסיבי** לכל המסכים
- **עיצוב מודרני** עם CSS מותאם
- **חוויית משתמש נעימה**

---

## API Endpoints מרכזיים 📡

### אימות
```
POST   /register          - רישום משתמש חדש
POST   /login             - התחברות משתמש
POST   /logout            - התנתקות משתמש
GET    /check-auth        - בדיקת סטטוס אימות
```

### חדרי שיחה
```
GET    /rooms             - קבלת כל החדרים
POST   /rooms             - יצירת חדר חדש
GET    /rooms/:id         - קבלת חדר ספציפי
DELETE /rooms/:id         - מחיקת חדר
```

### הודעות
```
GET    /messages/:roomId  - קבלת הודעות של חדר
POST   /messages          - שליחת הודעה חדשה
DELETE /messages/:id      - מחיקת הודעה
```

### משתמשים
```
GET    /users             - קבלת כל המשתמשים
GET    /users/:id         - קבלת משתמש ספציפי
PUT    /users/:id         - עדכון משתמש
DELETE /users/:id         - מחיקת משתמש
```

---

## Socket.IO Events 🔌

### Client → Server
```
join_room         - הצטרפות לחדר
leave_room        - עזיבת חדר
send_message      - שליחת הודעה
typing            - משתמש מקליד
stop_typing       - משתמש הפסיק להקליד
```

### Server → Client
```
room_list         - רשימת חדרים מעודכנת
receive_message   - הודעה חדשה
user_joined       - משתמש הצטרף
user_left         - משתמש עזב
room_users        - משתמשים בחדר
typing_status     - סטטוס הקלדה
error             - שגיאה
```

---

## מבנה מסד הנתונים 🗄️

### Collections
```
users          - משתמשים רשומים
rooms          - חדרי שיחה
messages       - הודעות
sessions       - sessions פעילים
sessionLogs    - לוגים של פעילות
```

---

## פיתוח עתידי 🔮

### תכונות מתוכננות
- [ ] העלאת קבצים ותמונות
- [ ] הודעות פרטיות (Direct Messages)
- [ ] קבוצות וערוצים
- [ ] חיפוש בהודעות
- [ ] אמוג'ים וסטיקרים
- [ ] הודעות קוליות
- [ ] שיתוף מיקום
- [ ] נוטיפיקציות Desktop
- [ ] תמיכה בשפות נוספות
- [ ] מצב כהה (Dark Mode)

---
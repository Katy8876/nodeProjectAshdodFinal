const router = require("express").Router();
const authBl = require("../bl`s/authBl")

router.post("/register", async (req, res) => {
    console.log("authRouter-6 ", req.body);
    let userData = req.body;

    let response = await authBl.register(userData);
    
    // Convert string response to JSON format
    if (typeof response === 'string') {
        if (response.toLowerCase().includes('created')) {
            res.json({ success: true, message: response });
        } else {
            res.json({ success: false, message: response });
        }
    } else {
        res.json(response);
    }
});


router.post("/login", async (req, res) => {
    console.log("authRouter-22 ", req.body);
    console.log('authRouter-23 Login endpoint hit with body:', req.body);
   
    let userData = req.body;
    let response = await authBl.login(userData);
    console.log("authRouter-26 ", response);
    console.log('authRouter-27 Login response:', response);
    
    // Convert string response to JSON format
    if (typeof response === 'string') {
        res.json({ success: false, message: response });
    } else if (response.token) {
        req.session.user = {
            userId: response.userId,
            token: response.token
        }
        console.log("login  ", req.session)
        res.json({ success: true, token: response.token, userId: response.userId });
    } else {
        res.json({ success: false, message: 'Login failed' });
    }
});

module.exports = router;

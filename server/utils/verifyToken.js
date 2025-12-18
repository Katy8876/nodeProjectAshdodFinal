const jwt = require("jsonwebtoken");

module.exports = verifyToken = (req, res, next) => {
    
    console.log("3333 verifyToken ",req.session.user.token)

    const token = req.headers["x-access-token"];
   console.log("4444 verifyToken ",token)

    if (!token) return res.send("Token not provided!");
    if (req.session.user.token!=token) return res.send("Token is not valid");
   // if (process.env.TOKEN_KEY==token)
    try {
        jwt.verify(token, process.env.TOKEN_KEY);
        next() //means to move on with the logic!
    } catch (error) {
        res.send("error with token verification: " + error.message);
    }
}


const router = require("express").Router();
const verifyToken = require("../utils/verifyToken");
const sessionLogModel = require("../models/SessionLogModel");

const usersBl = require("../bl`s/usersBl");

const jFileUtil=require("../utils/jsonFileUtil")

//middleware
router.use(verifyToken, async (req, res, next) => {
     try {
        console.log(" usersRouter 12  ",{verifyToken})
        await sessionLogModel.create({
            userId: req.session.user.userId,
            username:req.session.user.username,
            route: req.originalUrl,
            method: req.method
        });
        const sessionLogs = await sessionLogModel.find({ userId: req.session.user.userId });
        console.log(" usersRouter 22  ",{sessionLogs})
        try{
            jFileUtil.saveData(sessionLogs[sessionLogs.length-1])
        }catch(error){
            res.send("json FAIL "+error.message)
        }
        next();
    } catch (error) {
        res.send(error.message)
    }
})

router.get("/users", async (req, res) => {
   console.log("/users"); 
        let response= await usersBl.getAllUsers();
        res.send(response);
});

router.get("/user/activtyLog/:id", async (req, res) => {
        let{id}=req.params
        let response= await jFileUtil.getDataById(id);
        console.log("this user have "+response.length+" actions in session" )
        res.send(response);
        console.log("   usersRouter 43  ",{response} );
});

router.get("/user/activtyLog/",async (req, res) => {
        
        let response= await jFileUtil.getUserTime();
        console.log("usersRouter- 49 this user have "+response.length+" actions in session" )
        res.send(response);
});

router.delete("/user/:id",async(req,res)=>{
    console.log("usersRouter- 55 Deleting user with id:", req.params.id)
    let{id}=req.params
    let response=await usersBl.deleteUser(id)
    res.send(response)
})  

module.exports = router;
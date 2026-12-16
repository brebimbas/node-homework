const express = require("express");
const passport = require("passport");
const userController = require("../controllers/userController");
const jwtMiddleware = require("../middleware/jwtMiddleware");
const {setJwtCookie} = require("../utils/auth.js");

const router = express.Router();

//EXISTING AUTHENTICATION
router.post("/register", userController.register);
router.post("/logon", userController.logon);
router.post("/logoff", jwtMiddleware, userController.logoff);
//OAUTH
router.get(
    "/auth/google",
    passport.authenticate("google", {
        scope: ["email", "profile"],
        session: false,
    })
);
router.get(
    "/auth/google/callback",
    passport.authenticate("google", {
        session: false,
        failureRedirect: `${process.env.FRONTEND_URL}/logon?error=google`,
    }),
    (req, res) => {
        setJwtCookie(req, res, req.user);
        res.redirect(process.env.FRONTEND_URL);
    }
);

router.get("/:id", jwtMiddleware, userController.show);

module.exports = router;
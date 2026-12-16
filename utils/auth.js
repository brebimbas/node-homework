const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");

function cookieFlags(req) {
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "Strict",
    };
}

function setJwtCookie(req, res, user) {
    const payload = {id: user.id, csrfToken: crypto.randomUUID()};
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: "1h",
    });

    res.cookie("jwt", token, {
        ...cookieFlags(req),
        maxAge: 3600000,
    });

    return payload.csrfToken;
}

module.exports = {setJwtCookie, cookieFlags};
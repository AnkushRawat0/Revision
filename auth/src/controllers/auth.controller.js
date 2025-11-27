const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const { v4: uuidv4 } = require("uuid");
const User = require("../models/user.model");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require("../utils/jwt");
const {
  loginRequestLimiter,
  trackFailedLogin,
  isIPBlocked,
  resetIP,
} = require("../middlewares/loginLimiter");

// Helper: set refresh token cookie (httpOnly)
const setRefreshTokenCookie = (res, token) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true",
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 24 * 7, //7 days
  };
  res.cookie("refreshToken", token, cookieOptions);
};

//SIGNUP
router.post("/signup", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and Password are required" });
    }

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(409).json({ message: "User already exists " });

    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const newUser = new User({ email, passwordHash });
    await newUser.save();

    return res.status(201).json({ message: "User Created " });
  } catch (error) {
    next(error);
  }
});

//LOGIN

router.post("/login", loginRequestLimiter, async (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;

  //blocked ip
  if (isIPBlocked(ip)) {
    console.log(`🚫 BLOCKED IP: ${ip}`);
    return res.status(429).json({
      message: "Too many failed attempts. Try again after 10 minutes.",
    });
  }

  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and Password are required" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      trackFailedLogin(ip);
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      trackFailedLogin(ip);
      return res.status(401).json({ message: "Invalid credentials" });
    }

    //success login counter 
    resetIP(ip);

    //create access token
    const accessToken = signAccessToken({
      id: user._id,
      email: user.email,
      roles: user.roles,
    });

    //create refresh tokens with jti
    const jti = uuidv4();
    const refreshToken = signRefreshToken({ id: user._id, jti });

    //store refresh token in db(rotation friendly )
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    const deviceInfo = req.headers["user-agent"] || "unknown";
    user.refreshTokens.push({ jti, expiresAt, deviceInfo });
    await user.save();

    //set refresh token to httpOnly and also send access token into body
    setRefreshTokenCookie(res, refreshToken);

    res.json({ accessToken });
  } catch (error) {
    next(error);
  }
});

//refresh token rotations

router.post("/refresh", async (req, res, next) => {
  try {
    //read token from cookie or body (choosing cookie for security)

    const token = req.cookies?.refreshToken || req.body.refreshToken;
    if (!token)
      return res.status(401).json({ message: "no refresh token provided " });

    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch (err) {
      //invalid token : could be tampered
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const { id, jti } = payload;
    const user = await User.findById(id);
    if (!user) return res.status(401).json({ message: "User Not Found  " });

    //found the record in db
    // Find the token record in DB
    const found = user.refreshTokens.find((rt) => rt.jti === jti);
    if (!found) {
      // Token reuse or theft: clear all refresh tokens to force re-login
      user.refreshTokens = [];
      await user.save();
      return res
        .status(401)
        .json({ message: "Refresh token not recognized. Please login again." });
    }
    // Token exists and is valid -> rotate
    // Remove the old jti
    user.refreshTokens = user.refreshTokens.filter((rt) => rt.jti !== jti);

    // Issue new tokens
    const newJti = uuidv4();
    const newRefreshToken = signRefreshToken({
      id: user._id,
      email: user.email,
      jti: newJti,
    });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    user.refreshTokens.push({
      jti: newJti,
      expiresAt,
      deviceInfo: found.deviceInfo,
    });
    await user.save();

    const newAccessToken = signAccessToken({
      id: user._id,
      email: user.email,
      roles: user.roles,
    });

    // set cookie
    setRefreshTokenCookie(res, newRefreshToken);

    res.json({ accessToken: newAccessToken });
  } catch (error) {
    next(error);
  }
});

// LOGOUT (invalidate single refresh token)
router.post("/logout", async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body.refreshToken;
    if (!token) {
      res.clearCookie("refreshToken");
      return res.json({ message: "Logged out" });
    }

    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch (err) {
      // invalid token: just clear cookie
      res.clearCookie("refreshToken");
      return res.json({ message: "Logged out" });
    }

    const { id, jti } = payload;
    const user = await User.findById(id);
    if (user) {
      user.refreshTokens = user.refreshTokens.filter((rt) => rt.jti !== jti);
      await user.save();
    }

    res.clearCookie("refreshToken");
    res.json({ message: "Logged out" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

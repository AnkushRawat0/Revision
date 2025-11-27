// src/middlewares/auth.middleware.js
const { verifyAccessToken } = require("../utils/jwt");
const User = require("../models/user.model");

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];
    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired access token" });
    }

    // Optionally load user
    const user = await User.findById(payload.id).select("-passwordHash");
    if (!user) return res.status(401).json({ message: "User not found" });

    req.user = { id: payload.id, email: payload.email, roles: payload.roles };
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { authMiddleware };

// server.js
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const authRoutes = require("./src/controllers/auth.controller");
const { authMiddleware } = require("./src/middlewares/auth.middleware");

const app = express();
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/auth", authRoutes);

// Protected example route
app.get("/api/protected", authMiddleware, (req, res) => {
  // req.user set by authMiddleware
  res.json({ message: "Protected data", userId: req.user.id, email: req.user.email });
});

// Global error handler (simple)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal Server Error" });
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
  })
  .catch(err => {
    console.error("Mongo error:", err);
  });

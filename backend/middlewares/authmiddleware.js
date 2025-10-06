const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Middleware to protect route
const auth = async (req, res, next) => {
  try {
    let token;

    // ✅ Get token from cookie first (your current approach)
    if (req.cookies && req.cookies.jwt) {
      token = req.cookies.jwt;
    }
    // ✅ Fallback to Authorization header (your friend's localStorage approach)
    else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    // ✅ Additional fallback for different header formats
    else if (req.headers.authorization) {
      token = req.headers.authorization;
    }

    if (!token) {
      return res.status(401).json({ 
        message: "Not Authorized, no token provided",
        debug: "Check cookies or Authorization header" 
      });
    }

    // ✅ Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(401).json({ message: "User not found" });
    }

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);

    // ✅ Handle expired token separately
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired, please login again" });
    }

    // ✅ Handle malformed JWT
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token format" });
    }

    res.status(401).json({ message: "Authentication failed", error: error.message });
  }
};

// Admin middleware
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Admin access required" });
  }
};

module.exports = { auth, adminOnly };
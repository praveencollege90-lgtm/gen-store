const jwt = require("jsonwebtoken");
require("dotenv").config();

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader)
    return res.status(401).json({ error: "Authorization header missing" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Token missing" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id, role, email }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

// For public pages that show a little more to a logged-in user.
const optionalAuth = (req, res, next) => {
  try {
    const token = (req.headers.authorization || "").split(" ")[1];
    if (token) req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    // An expired token just means "not logged in" here.
  }
  next();
};

module.exports = { authMiddleware, optionalAuth };

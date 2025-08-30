// middleware/auth.js
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

module.exports = function auth(req, res, next) {
  // be tolerant of header casing
  const header = req.headers.authorization || req.headers.Authorization || null;

  // DEBUG: see exactly what arrives
  console.log("[AUTH] Authorization:", header);

  if (!header) return res.status(401).json({ error: "No token provided" });

  const [scheme, token] = header.split(" ");
  if (!/^Bearer$/i.test(scheme) || !token) {
    return res.status(401).json({ error: "Malformed token" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { user_id, email, iat, exp }
    next();
  } catch (e) {
    console.log("[AUTH] verify error:", e.message);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

import jwt from "jsonwebtoken";

const SESSION_SECRET = process.env.SESSION_SECRET || "dev-secret-change-in-production";

export function requireSession(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: { message: "Authentication required" } });
  }

  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, SESSION_SECRET);
    req.currentUser = payload;
    next();
  } catch {
    return res.status(401).json({ error: { message: "Invalid or expired session" } });
  }
}

export function signToken(payload) {
  return jwt.sign(payload, SESSION_SECRET, { expiresIn: "8h" });
}

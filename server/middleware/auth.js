import jwt from "jsonwebtoken";
import User from "../models/User.js";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

export async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer "))
      return res.status(401).json({ message: "Unauthorized" });

    const token = authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const payload = jwt.verify(token, ACCESS_SECRET);
    // attach user minimal info to request
    req.user = { id: payload.id, role: payload.role };

    // optionally, you can fetch fresh user info:
    // const user = await User.findById(payload.id).select("-password -refreshToken");
    // req.user = user;

    next();
  } catch (err) {
    console.error("Auth error:", err);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

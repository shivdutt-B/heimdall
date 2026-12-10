const { jwtVerify } = require("jose");
const prisma = require("../utils/prisma");

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

/**
 * Authentication middleware to verify JWT tokens
 */
const authMiddleware = async (req, res, next) => {
  const token = req.header("x-auth-token");
  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  let decoded;
  try {
    decoded = await jwtVerify(token, JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (err) {
    return res.status(401).json({ message: "Token is not valid" });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: decoded.payload.userId },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      return res.status(401).json({ message: "User not found, authorization denied" });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("Auth middleware error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = authMiddleware;

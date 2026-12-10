const prisma = require("../utils/prisma");
const bcrypt = require("bcryptjs");
const { SignJWT } = require("jose");
const { validationResult } = require("express-validator");
const { sendVerificationCodeEmail } = require("../utils/email");
const { OAuth2Client } = require("google-auth-library");

// Dummy hash so a login for a non-existent email costs the same as a wrong password
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("dummy-password", 10);
const VERIFICATION_CODE_EXPIRY = 10 * 60 * 1000; // 10 minutes

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

const JWT_EXPIRES_SECONDS = (() => {
  const raw = (process.env.JWT_EXPIRES_IN || "7d").trim().toLowerCase();
  const m = /^(\d+)\s*([smhdwy]?)$/.exec(raw);
  if (!m) return 7 * 86400;
  const mult = { s: 1, m: 60, h: 3600, d: 86400, w: 604800, y: 31536000 }[m[2] || "d"];
  return parseInt(m[1], 10) * (mult || 86400);
})();

const signToken = async (user) =>
  await new SignJWT({ userId: user.id })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(new Date(Date.now() + JWT_EXPIRES_SECONDS * 1000))
    .sign(JWT_SECRET);

const generateCode = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

const sendCode = async (email) => {
  await prisma.verificationCode.deleteMany({ where: { email } });
  const code = generateCode();
  await prisma.verificationCode.create({
    data: { email, code, expiresAt: new Date(Date.now() + VERIFICATION_CODE_EXPIRY) },
  });
  await sendVerificationCodeEmail({ to: email, code });
};

/**
 * Register: create an unverified user and send a verification code.
 * @route POST /api/auth/register
 */
exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password } = req.body;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });

    if (existing && existing.emailVerified) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if (existing) {
      // Re-registering an unverified email: update details and resend the code
      await prisma.user.update({
        where: { id: existing.id },
        data: { name, password: hashedPassword },
      });
    } else {
      await prisma.user.create({
        data: { name, email, password: hashedPassword },
      });
    }

    await sendCode(email);

    res.status(201).json({ message: "Verification code sent to your email" });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).send("Server error");
  }
};

/**
 * Verify email code and complete registration.
 * @route POST /api/auth/verify-email
 */
exports.verifyEmail = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, code } = req.body;

  try {
    const verification = await prisma.verificationCode.findFirst({
      where: { email, code, expiresAt: { gt: new Date() } },
    });

    if (!verification) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true },
    });
    await prisma.verificationCode.delete({ where: { id: verification.id } });

    const token = await signToken(user);
    res.json({ token, user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error("Verify email error:", err.message);
    res.status(500).send("Server error");
  }
};

/**
 * Login user (email + password).
 * @route POST /api/auth/login
 */
exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.password) {
      // Run a dummy compare so missing emails cost the same as wrong passwords
      await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (!user.emailVerified) {
      return res.status(400).json({ message: "Please verify your email before signing in" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = await signToken(user);
    res.json({ token, user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).send("Server error");
  }
};

/**
 * Sign in / sign up with Google.
 * @route POST /api/auth/google
 */
exports.googleAuth = async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    return res.status(400).json({ message: "Missing Google credential" });
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email || !payload.sub) {
      return res.status(400).json({ message: "Invalid Google token" });
    }

    const email = payload.email.toLowerCase();
    const googleId = payload.sub;
    const name = payload.name || email.split("@")[0];

    let user = await prisma.user.findUnique({ where: { googleId } });
    if (!user) {
      user = await prisma.user.findUnique({ where: { email } });
    }

    if (user) {
      // Link the Google identity (and mark verified — Google verified the email)
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId, emailVerified: true },
      });
    } else {
      user = await prisma.user.create({
        data: { email, name, googleId, emailVerified: true },
      });
    }

    const token = await signToken(user);
    res.json({ token, user: { name: user.name, email: user.email } });
  } catch (err) {
    console.error("Google auth error:", err.message);
    res.status(400).json({ message: "Google authentication failed" });
  }
};

/**
 * Get authenticated user
 * @route GET /api/auth/me
 */
exports.getMe = async (req, res) => {
  try {
    // req.user is set in auth middleware
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { name: true, email: true },
    });

    res.json(user);
  } catch (err) {
    console.error("Get me error:", err.message);
    res.status(500).send("Server error");
  }
};

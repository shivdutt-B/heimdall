require("dotenv").config();

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET environment variable is not set");
  process.exit(1);
}

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const prisma = require("./utils/prisma");
const heimdall = require('heimdall-nodejs-sdk');

// Import routes
const authRoutes = require("./routes/auth.routes");
const serverRoutes = require("./routes/server.routes");
const userRoutes = require("./routes/user.routes");

// Create Express app
const app = express();
heimdall.ping(app)

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Set up routes
app.use("/api/auth", authRoutes);
app.use("/api/servers", serverRoutes);
app.use("/api/users", userRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("Welcome to Heimdall API");
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: "Internal Server Error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

if (require.main === module) {
  // Start server
  const PORT = process.env.PORT || 5000;
  const server = app.listen(PORT, async () => {
    console.log(`Server running on port ${PORT}`);
  });

  // Handle shutdown gracefully
  const shutdown = async () => {
    console.log("Shutting down server...");

    // Disconnect from Prisma
    await prisma.$disconnect();
    console.log("Prisma client disconnected");

    // Close the server
    server.close(() => {
      console.log("Server closed");
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

module.exports = app;

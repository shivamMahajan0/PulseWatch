
const dns = require("node:dns");

// Configure DNS before connecting to MongoDB
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Load environment variables
require("dotenv").config({ quiet: true });

const app = require("./app.js");
const connectDB = require("./config/db.js");

const {
  startMonitorScheduler
} = require("./services/monitorScheduler.js");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from backend/.env");
    }

    console.log("Connecting to MongoDB...");

    await connectDB();

    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);

      startMonitorScheduler();
    });

  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();


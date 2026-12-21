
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
      throw new Error("MONGODB_URI is missing");
    }

    console.log("Connecting to MongoDB...");

    await connectDB();

    console.log("MongoDB connected successfully");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);

      startMonitorScheduler();
      console.log("Monitor scheduler started");
    });

  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();



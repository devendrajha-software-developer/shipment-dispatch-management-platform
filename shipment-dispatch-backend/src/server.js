
import app from "./app.js";
import connectDatabase from "./config/database.js";
import { env } from "./config/env.js";
import logger from "./config/logger.js";

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Start Express server
    app.listen(env.PORT, () => {
      logger.info(`Server running on port ${env.PORT}`);
    });
  } catch (error) {
    logger.error("Failed to start server", {
      message: error.message,
    });

    process.exit(1); // stops the application if startup fails.
  }
};

startServer();

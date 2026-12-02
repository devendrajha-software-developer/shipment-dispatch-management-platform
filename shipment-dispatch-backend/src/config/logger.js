// For logging throughout our application, we'll use the Winston library to create a centralized logger.

/*
This gives us:
- Console logging during development.
- Error logs in logs/error.log.
- All application logs in logs/combined.log.
- JSON-formatted logs for production analysis.

*/

import winston from "winston";

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",

  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),

  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),

    new winston.transports.File({
      filename: "logs/error.log",
      level: "error",
    }),

    new winston.transports.File({
      filename: "logs/combined.log",
    }),
  ],
});

export default logger;

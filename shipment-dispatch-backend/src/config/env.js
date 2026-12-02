// Instead of accessing process.env throughout the application, we'll centralize configuration in one place.
import dotenv from "dotenv";

dotenv.config();

const mongodbdotEnvVariabless = ["MONGODB_URI"];

for (const dotEnvVariables of mongodbdotEnvVariabless) {
  if (!process.env[dotEnvVariables]) {
    throw new Error(`Missing required environment dotEnvVariables: ${dotEnvVariables}`);
  }
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 5000,
  MONGODB_URI: process.env.MONGODB_URI,
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
};

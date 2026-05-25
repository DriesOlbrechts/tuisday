import dotenv from "dotenv";
import { loadConfigFile } from "./config";

// Config file values (lowest priority — shell env vars and .env override)
const config = loadConfigFile();
if (config.MONDAY_API_TOKEN && !process.env.MONDAY_API_TOKEN) {
  process.env.MONDAY_API_TOKEN = config.MONDAY_API_TOKEN;
}
if (config.MONDAY_BOARD_LIMIT && !process.env.MONDAY_BOARD_LIMIT) {
  process.env.MONDAY_BOARD_LIMIT = String(config.MONDAY_BOARD_LIMIT);
}

// .env is dev-only fallback
if (!process.env.MONDAY_API_TOKEN && process.env.NODE_ENV !== "production") {
  dotenv.config();
}

if (!process.env.MONDAY_API_TOKEN) {
  console.error(
    "Error: MONDAY_API_TOKEN is required.\n" +
      "Set it in your shell, or create ~/.config/tuisday/config.json:\n" +
      '  { "MONDAY_API_TOKEN": "your-token" }',
  );
  process.exit(1);
}

const ENV = {
  MONDAY_API_TOKEN: process.env.MONDAY_API_TOKEN!,
  MONDAY_BOARD_LIMIT: process.env.MONDAY_BOARD_LIMIT || "500",
  NODE_ENV: process.env.NODE_ENV || "production",
};
export default ENV;

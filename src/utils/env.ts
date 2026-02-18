import dotenv from "dotenv";
dotenv.config();
if (!process.env["MONDAY_API_TOKEN"]) {
  throw "No api token in .env";
}
const ENV = {
  MONDAY_API_TOKEN: process.env["MONDAY_API_TOKEN"],
  MONDAY_BOARD_LIMIT: process.env["MONDAY_BOARD_LIMIT"] || 500,
  NODE_ENV: "development",
};
export default ENV;

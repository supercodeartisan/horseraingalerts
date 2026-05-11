import "dotenv/config";
import { initSchema } from "../src/db/index.js";

initSchema();
console.log("Database schema initialised.");

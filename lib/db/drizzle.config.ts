import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

// MongoDB Connection Configuration
// Note: This file is kept for reference. The actual connection is handled
// via mongoose in src/index.ts and src/connection.ts

const MONGODB_URI = process.env.MONGODB_URI || process.env.DATABASE_URL;

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI must be set. Did you forget to provision a database?");
}

console.log("MongoDB Configuration:");
console.log("  URI:", MONGODB_URI.replace(/\/\/.*:.*@/, "//****:****@")); // Mask credentials
console.log("  Database name extracted from URI");

// Export config for potential future use
export const mongoConfig = {
  uri: MONGODB_URI,
  options: {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  },
};
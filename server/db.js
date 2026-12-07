import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });

export async function connectDb() {
  const uri = process.env.DATABASE_CONNECTION_STRING;
  if (!uri) return false;
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  return mongoose.connection.readyState === 1;
}

export function usingMongo() {
  return mongoose.connection.readyState === 1;
}

export function mongoStatus() {
  const configured = Boolean(process.env.DATABASE_CONNECTION_STRING);
  const mongo = usingMongo();
  if (!configured) {
    return {
      mongo: false,
      database: "not configured",
      note: "DATABASE_CONNECTION_STRING is not set.",
    };
  }
  if (!mongo) {
    return {
      mongo: false,
      database: "not connected",
      note: "DATABASE_CONNECTION_STRING is configured but Mongoose is not connected.",
    };
  }
  return {
    mongo: true,
    database: "connected",
    note: "DATABASE_CONNECTION_STRING is configured.",
  };
}

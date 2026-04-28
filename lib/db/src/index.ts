import mongoose from "mongoose";
import { connectToDatabase } from "./connection";
import { UserModel, SessionModel } from "./models/auth";
import { RecommendationModel } from "./models/recommendations";

export { connectToDatabase, UserModel, SessionModel, RecommendationModel };
export * from "./models/auth";
export * from "./models/recommendations";

const db = mongoose.connection;

export default db;

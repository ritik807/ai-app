import mongoose, { Schema, Document } from "mongoose";

export interface IRecommendation extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  skills: string[];
  interests: string[];
  rawInput?: string;
  results: unknown;
  createdAt: Date;
}

const RecommendationSchema = new Schema<IRecommendation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    skills: { type: [String], required: true },
    interests: { type: [String], required: true },
    rawInput: { type: String },
    results: { type: Schema.Types.Mixed, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

export const RecommendationModel = mongoose.model<IRecommendation>(
  "Recommendation",
  RecommendationSchema,
);

export type { IRecommendation };
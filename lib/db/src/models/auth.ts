import mongoose, { Schema, Document } from "mongoose";

export interface ISession extends Document {
  sid: string;
  sess: Record<string, unknown>;
  expire: Date;
}

const SessionSchema = new Schema<ISession>({
  sid: { type: String, required: true, unique: true },
  sess: { type: Schema.Types.Mixed, required: true },
  expire: { type: Date, required: true, index: true },
});

export const SessionModel = mongoose.model<ISession>("Session", SessionSchema);

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  passwordHash?: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, unique: true, sparse: true },
    passwordHash: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    profileImageUrl: { type: String },
  },
  {
    timestamps: true,
  },
);

export const UserModel = mongoose.model<IUser>("User", UserSchema);

export type { ISession, IUser };
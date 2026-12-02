import mongoose, { Schema, Document } from "mongoose";

export interface ISession extends Document {
    userId: mongoose.Types.ObjectId;
    refreshToken: string;
    expiresAt: Date;
    isRevoked: boolean;
}

const sessionSchema = new Schema<ISession>(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        refreshToken: {
            type: String,
            required: true,
            unique: true
        },

        expiresAt: {
            type: Date,
            required: true
        },

        isRevoked: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Session = mongoose.model<ISession>(
    "Session",
    sessionSchema
);

export default Session;
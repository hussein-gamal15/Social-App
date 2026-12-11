import mongoose, { Schema, Document } from "mongoose";

export interface INotification extends Document {
    recipient: mongoose.Types.ObjectId;
    sender: mongoose.Types.ObjectId;
    type: "comment" | "reply";
    post: mongoose.Types.ObjectId;
    comment: mongoose.Types.ObjectId;
    message: string;
    isSeen: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
    {
        recipient: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        sender: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        type: {
            type: String,
            enum: ["comment", "reply"],
            required: true
        },
        post: {
            type: Schema.Types.ObjectId,
            ref: "Post",
            required: true
        },
        comment: {
            type: Schema.Types.ObjectId,
            ref: "Comment",
            required: true
        },
        message: {
            type: String,
            required: true,
            trim: true
        },
        isSeen: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Notification = mongoose.model<INotification>("Notification", notificationSchema);

export default Notification;
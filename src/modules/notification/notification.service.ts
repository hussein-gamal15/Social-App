import mongoose from "mongoose";
import Notification from "../../models/notification.model";

export const createNotificationService = async (data: {
    recipientId: string;
    senderId: string;
    type: "comment" | "reply";
    postId: string;
    commentId: string;
    message: string;
}) => {
    // Auto-trigger only if sender_id != recipient_id
    if (data.recipientId === data.senderId) {
        return null;
    }

    return await Notification.create({
        recipient: data.recipientId,
        sender: data.senderId,
        type: data.type,
        post: data.postId,
        comment: data.commentId,
        message: data.message
    });
};

export const getUserNotificationsService = async (userId: string) => {
    const [notifications, unseenCount] = await Promise.all([
        Notification.find({ recipient: userId })
            .populate("sender", "name username profilePicture")
            .populate("post", "content")
            .populate("comment", "content parentId")
            .sort({ createdAt: -1 }),
        Notification.countDocuments({ recipient: userId, isSeen: false })
    ]);

    return {
        unseenCount,
        notifications
    };
};

export const markNotificationAsSeenService = async (
    notificationId: string,
    userId: string
) => {
    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
        throw { status: 400, message: "Invalid notification ID" };
    }

    const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, recipient: userId },
        { isSeen: true },
        { new: true }
    );

    if (!notification) {
        throw { status: 404, message: "Notification not found" };
    }

    return notification;
};

export const markAllNotificationsAsSeenService = async (userId: string) => {
    await Notification.updateMany(
        { recipient: userId, isSeen: false },
        { isSeen: true }
    );
};

export const deleteNotificationService = async (
    notificationId: string,
    userId: string
) => {
    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
        throw { status: 400, message: "Invalid notification ID" };
    }

    const notification = await Notification.findOneAndDelete({
        _id: notificationId,
        recipient: userId
    });

    if (!notification) {
        throw { status: 404, message: "Notification not found" };
    }
};
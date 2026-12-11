import { Request, Response, NextFunction } from "express";
import {
    getUserNotificationsService,
    markNotificationAsSeenService,
    markAllNotificationsAsSeenService,
    deleteNotificationService
} from "./notification.service";

type AuthRequest = Request & { userId: string };

export const getUserNotificationsController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        const result = await getUserNotificationsService(userId);

        res.status(200).json({
            success: true,
            unseenCount: result.unseenCount,
            data: result.notifications
        });
    } catch (error) {
        next(error);
    }
};

export const markNotificationAsSeenController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        const notification = await markNotificationAsSeenService(
            req.params.notificationId as string,
            userId
        );

        res.status(200).json({
            success: true,
            message: "Notification marked as seen",
            data: notification
        });
    } catch (error) {
        next(error);
    }
};

export const markAllNotificationsAsSeenController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        await markAllNotificationsAsSeenService(userId);

        res.status(200).json({
            success: true,
            message: "All notifications marked as seen"
        });
    } catch (error) {
        next(error);
    }
};

export const deleteNotificationController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        await deleteNotificationService(
            req.params.notificationId as string,
            userId
        );

        res.status(200).json({
            success: true,
            message: "Notification deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
import { Router } from "express";
import {
    getUserNotificationsController,
    markNotificationAsSeenController,
    markAllNotificationsAsSeenController,
    deleteNotificationController
} from "./notification.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", authenticate, getUserNotificationsController);
router.patch("/seen-all", authenticate, markAllNotificationsAsSeenController);
router.patch("/:notificationId/seen", authenticate, markNotificationAsSeenController);
router.delete("/:notificationId", authenticate, deleteNotificationController);

export default router;
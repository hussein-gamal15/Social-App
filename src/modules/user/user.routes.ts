import { Router } from "express";
import {
    getMyProfileController,
    updateMyProfileController,
    followUserController,
    unfollowUserController,
    searchUsersController,
    getUserSuggestionsController,
    getUserProfileController,
    updatePrivacySettingsController
} from "./user.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.get("/profile", authenticate, getMyProfileController);

router.patch("/profile", authenticate, updateMyProfileController);
router.post("/:userId/follow", authenticate, followUserController);
router.delete("/:userId/follow", authenticate, unfollowUserController);
router.get("/search", authenticate, searchUsersController);
router.get("/suggestions", authenticate, getUserSuggestionsController);
router.get("/:userId/profile", authenticate, getUserProfileController);
router.patch("/privacy", authenticate, updatePrivacySettingsController);


export default router;
import { Request, Response } from "express";
import {
    getMyProfile,
    updateMyProfile,
    followUser,
    unfollowUser,
    searchUsers,
    getUserSuggestions,
    getUserProfile,
    updatePrivacySettings
} from "./user.service";

// Get My Profile
export const getMyProfileController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const user = await getMyProfile(
    (req as Request & { userId: string }).userId
);

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to get profile"
        });
    }
};

// Update My Profile
export const updateMyProfileController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const user = await updateMyProfile((req as Request & { userId: string }).userId,
    req.body);

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: user
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to update profile"
        });
    }
};

// Follow User
export const followUserController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const currentUserId = (req as Request & { userId: string }).userId;
       const userId = Array.isArray(req.params.userId)
    ? req.params.userId[0]
    : req.params.userId;

if (!userId) {
    res.status(400).json({
        success: false,
        message: "User ID is required"
    });
    return;
}

        const result = await followUser(currentUserId, userId);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to follow user"
        });
    }
};

// Unfollow User
export const unfollowUserController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const currentUserId = (req as Request & { userId: string }).userId;
        const userId = Array.isArray(req.params.userId)
    ? req.params.userId[0]
    : req.params.userId;

if (!userId) {
    res.status(400).json({
        success: false,
        message: "User ID is required"
    });
    return;
}

        const result = await unfollowUser(currentUserId, userId);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Failed to unfollow user"
        });
    }
};
// Search Users
export const searchUsersController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = (req as Request & { userId: string }).userId;
        const searchTerm = req.query.q;

        if (typeof searchTerm !== "string" || !searchTerm.trim()) {
            res.status(400).json({
                success: false,
                message: "Search term is required"
            });
            return;
        }

        const users = await searchUsers(userId, searchTerm);

        res.status(200).json({
            success: true,
            results: users.length,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Server error"
        });
    }
};

// Get User Suggestions
export const getUserSuggestionsController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = (req as Request & { userId: string }).userId;

        const users = await getUserSuggestions(userId);

        res.status(200).json({
            success: true,
            results: users.length,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Server error"
        });
    }
};
// Get Another User Profile
export const getUserProfileController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const currentUserId = (req as Request & { userId: string }).userId;

        const targetUserId = Array.isArray(req.params.userId)
            ? req.params.userId[0]
            : req.params.userId;

        if (!targetUserId) {
            res.status(400).json({
                success: false,
                message: "User ID is required"
            });
            return;
        }

        const user = await getUserProfile(currentUserId, targetUserId);

        res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Server error";

        res.status(message === "User not found" ? 404 :
            message === "This account is private" ? 403 : 500).json({
                success: false,
                message
            });
    }
};
// Update Account Privacy
export const updatePrivacySettingsController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const userId = (req as Request & { userId: string }).userId;
        const { isPrivate } = req.body;

        if (typeof isPrivate !== "boolean") {
            res.status(400).json({
                success: false,
                message: "isPrivate must be true or false"
            });
            return;
        }

        const user = await updatePrivacySettings(userId, isPrivate);

        res.status(200).json({
            success: true,
            message: "Privacy settings updated successfully",
            user
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : "Server error";

        res.status(message === "User not found" ? 404 : 500).json({
            success: false,
            message
        });
    }
};
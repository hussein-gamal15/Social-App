import User from "../../models/user.model";

// Get My Profile
export const getMyProfile = async (userId: string) => {
    const user = await User.findById(userId).select("-password -emailVerificationCode -emailVerificationExpires -passwordResetCode -passwordResetExpires");

    if (!user) {
        throw new Error("User not found");
    }

    return user;
};

// Update My Profile
export const updateMyProfile = async (
    userId: string,
    data: {
        name?: string;
        username?: string;
        bio?: string;
        profilePicture?: string;
    }
) => {
    const updates: Record<string, string> = {};

    if (data.name !== undefined) updates.name = data.name;
    if (data.username !== undefined) updates.username = data.username.toLowerCase();
    if (data.bio !== undefined) updates.bio = data.bio;
    if (data.profilePicture !== undefined) updates.profilePicture = data.profilePicture;

    const user = await User.findByIdAndUpdate(
        userId,
        { $set: updates },
        { new: true, runValidators: true }
    ).select(
    "-password -emailVerificationCode -emailVerificationExpires -passwordResetCode -passwordResetExpires"
);

    if (!user) {
        throw new Error("User not found");
    }

    return user;
};

// Follow User
export const followUser = async (
    currentUserId: string,
    targetUserId: string
) => {
    if (currentUserId === targetUserId) {
        throw new Error("You cannot follow yourself");
    }

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!currentUser || !targetUser) {
        throw new Error("User not found");
    }

    if (currentUser.following.some(
        id => id.toString() === targetUserId
    )) {
        throw new Error("You are already following this user");
    }

    await User.findByIdAndUpdate(currentUserId, {
        $addToSet: { following: targetUser._id }
    });

    await User.findByIdAndUpdate(targetUserId, {
        $addToSet: { followers: currentUser._id }
    });

    return {
        message: "User followed successfully"
    };
};

// Unfollow User
export const unfollowUser = async (
    currentUserId: string,
    targetUserId: string
) => {
    if (currentUserId === targetUserId) {
        throw new Error("You cannot unfollow yourself");
    }

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!currentUser || !targetUser) {
        throw new Error("User not found");
    }

    const isFollowing = currentUser.following.some(
        id => id.equals(targetUser._id)
    );

    if (!isFollowing) {
        throw new Error("You are not following this user");
    }

    currentUser.following = currentUser.following.filter(
        id => !id.equals(targetUser._id)
    );

    targetUser.followers = targetUser.followers.filter(
        id => !id.equals(currentUser._id)
    );

    await currentUser.save();
    await targetUser.save();

    return {
        message: "User unfollowed successfully"
    };
};
// Search Users
export const searchUsers = async (
    currentUserId: string,
    searchTerm: string
) => {
    const users = await User.find({
        _id: { $ne: currentUserId },
        $or: [
            { name: { $regex: searchTerm, $options: "i" } },
            { username: { $regex: searchTerm, $options: "i" } }
        ]
    })
        .select("_id name username profilePicture bio")
        .limit(20);

    return users;
};

// Get User Suggestions
export const getUserSuggestions = async (
    currentUserId: string
) => {
    const currentUser = await User.findById(currentUserId);

    if (!currentUser) {
        throw new Error("User not found");
    }

    const users = await User.find({
        _id: {
            $ne: currentUserId,
            $nin: currentUser.following
        }
    })
        .select("_id name username profilePicture bio")
        .limit(10);

    return users;
};
// Get User Profile
export const getUserProfile = async (
    currentUserId: string,
    targetUserId: string
) => {
    const targetUser = await User.findById(targetUserId)
        .select("_id name username bio profilePicture isPrivate followers following");

    if (!targetUser) {
        throw new Error("User not found");
    }

    const isOwner = currentUserId === targetUserId;

    const isFollowing = targetUser.followers.some(
        id => id.toString() === currentUserId
    );

    if (targetUser.isPrivate && !isOwner && !isFollowing) {
        throw new Error("This account is private");
    }

    return {
        _id: targetUser._id,
        name: targetUser.name,
        username: targetUser.username,
        bio: targetUser.bio,
        profilePicture: targetUser.profilePicture,
        isPrivate: targetUser.isPrivate,
        followersCount: targetUser.followers.length,
        followingCount: targetUser.following.length
    };
};
// Update Account Privacy
export const updatePrivacySettings = async (
    userId: string,
    isPrivate: boolean
) => {
    const user = await User.findByIdAndUpdate(
        userId,
        { isPrivate },
        { new: true }
    ).select("_id name username isPrivate");

    if (!user) {
        throw new Error("User not found");
    }

    return user;
};
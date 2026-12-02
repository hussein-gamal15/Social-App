import Session from "../../models/session.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../../models/user.model";
import { randomInt,randomBytes } from "crypto";
import { sendVerificationEmail, sendPasswordResetEmail } from "../utils/email";
import { OAuth2Client } from "google-auth-library";
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate Access Token
const generateAccessToken = (userId: string): string => {
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
        throw new Error("JWT_ACCESS_SECRET is missing");
    }

    return jwt.sign(
        { userId },
        secret,
        { expiresIn: "15m" }
    );
};
const generateRefreshToken = (userId: string): string => {
    const secret = process.env.JWT_REFRESH_SECRET;

    if (!secret) {
        throw new Error("JWT_REFRESH_SECRET is missing");
    }

    return jwt.sign(
        { userId },
        secret,
        { expiresIn: "7d" }
    );
};

// Register User
export const registerUser = async (data: {
    name: string;
    username: string;
    email: string;
    password: string;
}) => {
    const { name, username, email, password } = data;

    const existingUser = await User.findOne({
        $or: [
            { email: email.toLowerCase() },
            { username: username.toLowerCase() }
        ]
    });

    if (existingUser) {
        throw new Error("Email or username already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
        name,
        username: username.toLowerCase(),
        email: email.toLowerCase(),
        password: hashedPassword
    });

    return {
        message: "User registered successfully",
        user: {
            id: user._id,
            name: user.name,
            username: user.username,
            email: user.email
        }
    };
};

// Login User
export const loginUser = async (
    email: string,
    password: string
) => {
    const user = await User.findOne({
        email: email.toLowerCase()
    }).select("+password");

    if (!user) {
        throw new Error("Invalid email or password");
    }
    if (!user.isEmailVerified) {
    throw new Error("Please verify your email first");
}

    const isPasswordCorrect = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordCorrect) {
        throw new Error("Invalid email or password");
    }

    const userId = user._id.toString();

    const accessToken = generateAccessToken(userId);
    const refreshToken = generateRefreshToken(userId);

    await Session.create({
        userId: user._id,
        refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    return {
        message: "Login successful",
        accessToken,
        refreshToken,
        user: {
            id: user._id,
            name: user.name,
            username: user.username,
            email: user.email
        }
    };
};
// Refresh Access Token
export const refreshAccessToken = async (refreshToken: string) => {
    const secret = process.env.JWT_REFRESH_SECRET;

    if (!secret) {
        throw new Error("JWT_REFRESH_SECRET is missing");
    }

    const session = await Session.findOne({
        refreshToken,
        isRevoked: false,
        expiresAt: { $gt: new Date() }
    });

    if (!session) {
        throw new Error("Invalid or expired refresh token");
    }

    try {
        const decoded = jwt.verify(refreshToken, secret) as {
            userId: string;
        };

        if (decoded.userId !== session.userId.toString()) {
            throw new Error("Invalid refresh token");
        }

        const accessToken = generateAccessToken(decoded.userId);

        return {
            message: "Access token refreshed successfully",
            accessToken
        };
    } catch {
        throw new Error("Invalid or expired refresh token");
    }
};
// Logout User
export const logoutUser = async (refreshToken: string) => {
    const session = await Session.findOneAndUpdate(
        {
            refreshToken,
            isRevoked: false
        },
        {
            isRevoked: true
        },
        {
            new: true
        }
    );

    if (!session) {
        throw new Error("Invalid or already revoked refresh token");
    }

    return {
        message: "Logout successful"
    };
};
// Verify Email
export const verifyEmail = async (
    email: string,
    code: string
) => {
    const user = await User.findOne({
        email: email.toLowerCase()
    });

    if (!user) {
        throw new Error("User not found");
    }

    if (user.isEmailVerified) {
        throw new Error("Email already verified");
    }

    if (
        user.emailVerificationCode !== code ||
        !user.emailVerificationExpires ||
        user.emailVerificationExpires.getTime() < Date.now()
    ) {
        throw new Error("Invalid or expired verification code");
    }

    user.isEmailVerified = true;
    user.emailVerificationCode = undefined;
    user.emailVerificationExpires = undefined;

    await user.save();

    return {
        message: "Email verified successfully"
    };
};
// Request Password Reset
export const requestPasswordReset = async (email: string) => {
    const user = await User.findOne({
        email: email.toLowerCase()
    });

    if (!user) {
        return {
            message: "If the account exists, a reset code will be sent."
        };
    }

    const code = randomInt(100000, 1000000).toString();

    user.passwordResetCode = code;
    user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

   console.log("Password Reset Code:", code);

    return {
        message: "If the account exists, a reset code will be sent."
    };
};

// Reset Password
export const resetPassword = async (
    email: string,
    code: string,
    newPassword: string
) => {
    const user = await User.findOne({
        email: email.toLowerCase()
    });

    if (
        !user ||
        user.passwordResetCode !== code ||
        !user.passwordResetExpires ||
        user.passwordResetExpires.getTime() < Date.now()
    ) {
        throw new Error("Invalid or expired reset code");
    }

    user.password = await bcrypt.hash(newPassword, 12);
    user.passwordResetCode = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    // Revoke all existing sessions
    await Session.updateMany(
        { userId: user._id, isRevoked: false },
        { isRevoked: true }
    );

    return {
        message: "Password reset successfully"
    };
};
export const googleLogin = async (idToken: string) => {
    const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (!payload?.email || payload.email_verified !== true) {
        throw new Error("Google account email is not verified");
    }

    const email = payload.email.toLowerCase();

    let user = await User.findOne({ email });

    if (!user) {
        const username =
            `${email.split("@")[0]}_${randomInt(100000, 999999)}`;

        const randomPassword = randomBytes(32).toString("hex");

        user = await User.create({
            name: payload.name || "Google User",
            username,
            email,
            password: await bcrypt.hash(randomPassword, 12),
            googleId: payload.sub,
            profilePicture: payload.picture || "",
            isEmailVerified: true
        });
    } else {
        if (user.googleId && user.googleId !== payload.sub) {
            throw new Error("This email is linked to another Google account");
        }

        user.googleId = payload.sub;
        user.isEmailVerified = true;

        if (payload.picture && !user.profilePicture) {
            user.profilePicture = payload.picture;
        }

        await user.save();
    }

    const accessToken = generateAccessToken(user._id.toString());
    const refreshToken = generateRefreshToken(user._id.toString());

    await Session.create({
        userId: user._id,
        refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    return { user, accessToken, refreshToken };
};
// Resend Verification Code
export const resendVerificationCode = async (email: string) => {
    const user = await User.findOne({
        email: email.toLowerCase()
    });

    if (!user) {
        throw new Error("User not found");
    }

    if (user.isEmailVerified) {
        throw new Error("Email is already verified");
    }

    const code = randomInt(100000, 1000000).toString();

    user.emailVerificationCode = code;
    user.emailVerificationExpires = new Date(
        Date.now() + 10 * 60 * 1000
    );

    await user.save();

   console.log("Verification Code:", code);


    return {
        message: "Verification code sent successfully"
    };
};
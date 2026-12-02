import { Request, Response } from "express";
import {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
    verifyEmail,
     requestPasswordReset,
    resetPassword,
    googleLogin,
    resendVerificationCode



} from "./auth.service";
export const registerController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const result = await registerUser(req.body);

        res.status(201).json({
            success: true,
            ...result
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Registration failed";

        res.status(400).json({
            success: false,
            message
        });
    }
};

export const loginController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { email, password } = req.body;

        const result = await loginUser(email, password);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Login failed";

        res.status(401).json({
            success: false,
            message
        });
    }
};
export const refreshController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            res.status(400).json({
                success: false,
                message: "Refresh token is required"
            });
            return;
        }

        const result = await refreshAccessToken(refreshToken);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        const message = error instanceof Error
            ? error.message
            : "Token refresh failed";

        res.status(401).json({
            success: false,
            message
        });
    }
};
export const logoutController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            res.status(400).json({
                success: false,
                message: "Refresh token is required"
            });
            return;
        }

        const result = await logoutUser(refreshToken);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        res.status(401).json({
            success: false,
            message: "Logout failed"
        });
    }
};
export const verifyEmailController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { email, code } = req.body;

        if (!email || !code) {
            res.status(400).json({
                success: false,
                message: "Email and code are required"
            });
            return;
        }

        const result = await verifyEmail(email, code);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Verification failed"
        });
    }
};

export const requestPasswordResetController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { email } = req.body;

        if (!email) {
            res.status(400).json({
                success: false,
                message: "Email is required"
            });
            return;
        }

        const result = await requestPasswordReset(email);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        console.error("Password Reset Error:", error);

        res.status(500).json({
            success: false,
            message: "Could not process request"
        });
    }
};

export const resetPasswordController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { email, code, newPassword } = req.body;

        if (!email || !code || !newPassword || newPassword.length < 8) {
            res.status(400).json({
                success: false,
                message: "Valid email, code and password (8+ characters) are required"
            });
            return;
        }

        const result = await resetPassword(email, code, newPassword);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Reset failed"
        });
    }
};
export const googleLoginController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { idToken } = req.body;

        if (!idToken) {
            res.status(400).json({
                success: false,
                message: "Google ID token is required"
            });
            return;
        }

        const result = await googleLogin(idToken);

        res.status(200).json({
            success: true,
            message: "Google login successful",
            data: result
        });
    } catch (error) {
        res.status(401).json({
            success: false,
            message: error instanceof Error ? error.message : "Google login failed"
        });
    }
};
export const resendVerificationCodeController = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { email } = req.body;

        if (!email) {
            res.status(400).json({
                success: false,
                message: "Email is required"
            });
            return;
        }

        const result = await resendVerificationCode(email);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Failed to resend verification code"
        });
    }
};
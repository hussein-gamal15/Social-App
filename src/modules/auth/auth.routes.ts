import { Router } from "express";

import {
    registerController,
    loginController,
    refreshController,
    logoutController,
    verifyEmailController,
    requestPasswordResetController,
resetPasswordController,
googleLoginController,
resendVerificationCodeController
    
} from "./auth.controller";

import {
    validateRegister,
    validateLogin
} from "./auth.validation";

const router = Router();

// Register
router.post(
    "/register",
    validateRegister,
    registerController
);

// Login
router.post(
    "/login",
    validateLogin,
    loginController
);
router.post("/refresh", refreshController);
router.post("/logout", logoutController);
router.post("/verify-email", verifyEmailController);
router.post("/forgot-password", requestPasswordResetController);
router.post("/reset-password", resetPasswordController);
router.post("/google", googleLoginController);
router.post(
    "/resend-verification",
    resendVerificationCodeController
);
export default router;
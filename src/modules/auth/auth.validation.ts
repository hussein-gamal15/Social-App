
import { Request, Response, NextFunction } from "express";

export const validateRegister = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
        res.status(400).json({
            success: false,
            message: "All fields are required"
        });
        return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
        res.status(400).json({
            success: false,
            message: "Invalid email address"
        });
        return;
    }

    if (password.length < 8) {
        res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters"
        });
        return;
    }

    next();
};

export const validateLogin = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const { email, password } = req.body;

    if (!email || !password) {
        res.status(400).json({
            success: false,
            message: "Email and password are required"
        });
        return;
    }

    next();
};

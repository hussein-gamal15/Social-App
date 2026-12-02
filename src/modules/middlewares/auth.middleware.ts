import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const authenticate = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                message: "Access token is required"
            });
            return;
        }

        const token = authHeader.split(" ")[1];
        const secret = process.env.JWT_ACCESS_SECRET;

        if (!secret) {
            throw new Error("JWT_ACCESS_SECRET is missing");
        }

        const decoded = jwt.verify(token, secret) as {
            userId: string;
        };

        (req as Request & { userId: string }).userId = decoded.userId;

        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: "Invalid or expired access token"
        });
    }
};
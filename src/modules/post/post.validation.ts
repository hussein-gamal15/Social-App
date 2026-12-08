import { Request, Response, NextFunction } from "express";

export const validatePostContent = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const { content } = req.body;

    if (!content || typeof content !== "string" || !content.trim()) {
        res.status(400).json({
            success: false,
            message: "Post content is required"
        });
        return;
    }

    next();
};
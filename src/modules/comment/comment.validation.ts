import { Request, Response, NextFunction } from "express";

export const validateCommentContent = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const { content } = req.body;

    if (!content || typeof content !== "string" || !content.trim()) {
        res.status(400).json({
            success: false,
            message: "Comment content is required"
        });
        return;
    }

    next();
};
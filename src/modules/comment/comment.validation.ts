import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

export const validateCommentContent = (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    const { content, parentId } = req.body;

    if (!content || typeof content !== "string" || !content.trim()) {
        res.status(400).json({
            success: false,
            message: "Comment content is required"
        });
        return;
    }

    if (parentId !== undefined && parentId !== null && !mongoose.Types.ObjectId.isValid(parentId)) {
        res.status(400).json({
            success: false,
            message: "Invalid parent comment ID"
        });
        return;
    }

    next();
};
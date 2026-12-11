import { Request, Response, NextFunction } from "express";
import {
    createCommentService,
    getPostCommentsService,
    getSingleCommentService,
    updateCommentService,
    deleteCommentService
} from "./comment.service";

type AuthRequest = Request & { userId: string };

export const createCommentController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        const postId = (req.params.postId || req.body.postId) as string;

        if (!postId) {
            res.status(400).json({ success: false, message: "postId is required" });
            return;
        }

        const comment = await createCommentService(
            postId,
            userId,
            req.body.content,
            req.body.parentId || null
        );

        res.status(201).json({
            success: true,
            message: req.body.parentId ? "Reply created successfully" : "Comment created successfully",
            data: comment
        });
    } catch (error) {
        next(error);
    }
};

export const getPostCommentsController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const comments = await getPostCommentsService(req.params.postId as string);

        res.status(200).json({
            success: true,
            data: comments
        });
    } catch (error) {
        next(error);
    }
};

export const getSingleCommentController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const comment = await getSingleCommentService(req.params.commentId as string);

        res.status(200).json({
            success: true,
            data: comment
        });
    } catch (error) {
        next(error);
    }
};

export const updateCommentController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        const comment = await updateCommentService(
            req.params.commentId as string,
            userId,
            req.body.content
        );

        res.status(200).json({
            success: true,
            message: "Comment updated successfully",
            data: comment
        });
    } catch (error) {
        next(error);
    }
};

export const deleteCommentController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        await deleteCommentService(req.params.commentId as string, userId);

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
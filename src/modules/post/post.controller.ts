import { Request, Response, NextFunction } from "express";
import {
    createPostService,
    getMyPostsService,
    getSinglePostService,
    updatePostService,
    deletePostService
} from "./post.service";

type AuthRequest = Request & { userId: string };

export const createPostController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        const post = await createPostService(userId, req.body.content);

        res.status(201).json({
            success: true,
            message: "Post created successfully",
            data: post
        });
    } catch (error) {
        next(error);
    }
};

export const getMyPostsController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        const posts = await getMyPostsService(userId);

        res.status(200).json({
            success: true,
            data: posts
        });
    } catch (error) {
        next(error);
    }
};

export const getSinglePostController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const post = await getSinglePostService(req.params.postId as string);

        res.status(200).json({
            success: true,
            data: post
        });
    } catch (error) {
        next(error);
    }
};

export const updatePostController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        const post = await updatePostService(
            req.params.postId as string,
            userId,
            req.body.content
        );

        res.status(200).json({
            success: true,
            message: "Post updated successfully",
            data: post
        });
    } catch (error) {
        next(error);
    }
};

export const deletePostController = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = (req as AuthRequest).userId;
        await deletePostService(req.params.postId as string, userId);

        res.status(200).json({
            success: true,
            message: "Post deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};
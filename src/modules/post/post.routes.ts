import { Router } from "express";
import {
    createPostController,
    getMyPostsController,
    getSinglePostController,
    updatePostController,
    deletePostController
} from "./post.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validatePostContent } from "./post.validation";
import commentRouter from "../comment/comment.routes";

const router = Router();

// Nested route: /posts/:postId/comments
router.use("/:postId/comments", commentRouter);

router.post("/", authenticate, validatePostContent, createPostController);
router.get("/", authenticate, getMyPostsController);
router.get("/:postId", authenticate, getSinglePostController);
router.patch("/:postId", authenticate, validatePostContent, updatePostController);
router.delete("/:postId", authenticate, deletePostController);

export default router;
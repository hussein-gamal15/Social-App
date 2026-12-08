import { Router } from "express";
import {
    createCommentController,
    getPostCommentsController,
    getSingleCommentController,
    updateCommentController,
    deleteCommentController
} from "./comment.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { validateCommentContent } from "./comment.validation";

const router = Router({ mergeParams: true });

router.post("/", authenticate, validateCommentContent, createCommentController);
router.get("/", authenticate, getPostCommentsController);
router.get("/:commentId", authenticate, getSingleCommentController);
router.patch("/:commentId", authenticate, validateCommentContent, updateCommentController);
router.delete("/:commentId", authenticate, deleteCommentController);

export default router;
import mongoose from "mongoose";
import Comment from "../../models/comment.model";
import Post from "../../models/post.model";
import Notification from "../../models/notification.model";
import { createNotificationService } from "../notification/notification.service";

export const createCommentService = async (
    postId: string,
    userId: string,
    content: string,
    parentId?: string | null
) => {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
        throw { status: 400, message: "Invalid post ID" };
    }

    const post = await Post.findById(postId);
    if (!post) {
        throw { status: 404, message: "Post not found" };
    }

    let parentComment = null;

    if (parentId) {
        if (!mongoose.Types.ObjectId.isValid(parentId)) {
            throw { status: 400, message: "Invalid parent comment ID" };
        }

        parentComment = await Comment.findById(parentId);
        if (!parentComment) {
            throw { status: 404, message: "Parent comment not found" };
        }

        if (parentComment.post.toString() !== postId) {
            throw { status: 400, message: "Parent comment does not belong to this post" };
        }
    }

    const comment = await Comment.create({
        content,
        author: userId,
        post: postId,
        parentId: parentId || null
    });

    // Auto-trigger notification (sender != recipient)
    if (parentComment) {
        await createNotificationService({
            recipientId: parentComment.author.toString(),
            senderId: userId,
            type: "reply",
            postId,
            commentId: comment._id.toString(),
            message: "replied to your comment"
        });
    } else {
        await createNotificationService({
            recipientId: post.author.toString(),
            senderId: userId,
            type: "comment",
            postId,
            commentId: comment._id.toString(),
            message: "commented on your post"
        });
    }

    return comment;
};

export const getPostCommentsService = async (postId: string) => {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
        throw { status: 400, message: "Invalid post ID" };
    }

    const post = await Post.findById(postId);
    if (!post) {
        throw { status: 404, message: "Post not found" };
    }

    // Fetch main comments (parentId IS NULL)
    const mainComments = await Comment.find({ post: postId, parentId: null })
        .populate("author", "name username profilePicture")
        .sort({ createdAt: 1 })
        .lean();

    const mainCommentIds = mainComments.map((c) => c._id);

    // Fetch nested replies (parentId = comment.id)
    const replies = await Comment.find({
        post: postId,
        parentId: { $in: mainCommentIds }
    })
        .populate("author", "name username profilePicture")
        .sort({ createdAt: 1 })
        .lean();

    const repliesByParentId = new Map<string, typeof replies>();
    for (const reply of replies) {
        const key = reply.parentId!.toString();
        const existing = repliesByParentId.get(key) || [];
        existing.push(reply);
        repliesByParentId.set(key, existing);
    }

    return mainComments.map((comment) => ({
        ...comment,
        replies: repliesByParentId.get(comment._id.toString()) || []
    }));
};

export const getSingleCommentService = async (commentId: string) => {
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
        throw { status: 400, message: "Invalid comment ID" };
    }

    const comment = await Comment.findById(commentId)
        .populate("author", "name username profilePicture")
        .lean();

    if (!comment) {
        throw { status: 404, message: "Comment not found" };
    }

    const replies = await Comment.find({ parentId: comment._id })
        .populate("author", "name username profilePicture")
        .sort({ createdAt: 1 })
        .lean();

    return {
        ...comment,
        replies
    };
};

export const updateCommentService = async (
    commentId: string,
    userId: string,
    content: string
) => {
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
        throw { status: 400, message: "Invalid comment ID" };
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
        throw { status: 404, message: "Comment not found" };
    }

    // Only the comment owner can update
    if (comment.author.toString() !== userId) {
        throw { status: 403, message: "Only the comment owner can update this comment" };
    }

    comment.content = content;
    await comment.save();
    return comment;
};

export const deleteCommentService = async (commentId: string, userId: string) => {
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
        throw { status: 400, message: "Invalid comment ID" };
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
        throw { status: 404, message: "Comment not found" };
    }

    const post = await Post.findById(comment.post);

    const isCommentOwner = comment.author.toString() === userId;
    const isPostOwner = post ? post.author.toString() === userId : false;

    // Only comment owner or post owner can delete
    if (!isCommentOwner && !isPostOwner) {
        throw {
            status: 403,
            message: "Only the comment owner or post owner can delete this comment"
        };
    }

    // Collect all descendant reply IDs for cascade deletion
    const idsToDelete: mongoose.Types.ObjectId[] = [comment._id];
    let frontier: mongoose.Types.ObjectId[] = [comment._id];

    while (frontier.length > 0) {
        const children = await Comment.find({ parentId: { $in: frontier } }, { _id: 1 }).lean();
        if (children.length === 0) break;
        frontier = children.map((c) => c._id);
        idsToDelete.push(...frontier);
    }

    // Cascade delete comments/replies and their related notifications
    await Promise.all([
        Comment.deleteMany({ _id: { $in: idsToDelete } }),
        Notification.deleteMany({ comment: { $in: idsToDelete } })
    ]);
};
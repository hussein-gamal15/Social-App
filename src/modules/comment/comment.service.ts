import mongoose from "mongoose";
import Comment from "../../models/comment.model";
import Post from "../../models/post.model";

export const createCommentService = async (
    postId: string,
    userId: string,
    content: string
) => {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
        throw { status: 400, message: "Invalid post ID" };
    }

    const post = await Post.findById(postId);
    if (!post) {
        throw { status: 404, message: "Post not found" };
    }

    return await Comment.create({
        content,
        author: userId,
        post: postId
    });
};

export const getPostCommentsService = async (postId: string) => {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
        throw { status: 400, message: "Invalid post ID" };
    }

    const post = await Post.findById(postId);
    if (!post) {
        throw { status: 404, message: "Post not found" };
    }

    return await Comment.find({ post: postId })
        .populate("author", "name username profilePicture")
        .sort({ createdAt: 1 });
};

export const getSingleCommentService = async (commentId: string) => {
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
        throw { status: 400, message: "Invalid comment ID" };
    }

    const comment = await Comment.findById(commentId).populate(
        "author",
        "name username profilePicture"
    );

    if (!comment) {
        throw { status: 404, message: "Comment not found" };
    }

    return comment;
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

    await comment.deleteOne();
};
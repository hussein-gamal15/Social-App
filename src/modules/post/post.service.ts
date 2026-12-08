import mongoose from "mongoose";
import Post from "../../models/post.model";
import Comment from "../../models/comment.model";

export const createPostService = async (userId: string, content: string) => {
    return await Post.create({
        content,
        author: userId
    });
};

// Retrieve all posts created by the logged-in user
export const getMyPostsService = async (userId: string) => {
    return await Post.find({ author: userId })
        .populate("author", "name username profilePicture")
        .sort({ createdAt: -1 });
};

export const getSinglePostService = async (postId: string) => {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
        throw { status: 400, message: "Invalid post ID" };
    }

    const post = await Post.findById(postId).populate(
        "author",
        "name username profilePicture"
    );

    if (!post) {
        throw { status: 404, message: "Post not found" };
    }

    return post;
};

export const updatePostService = async (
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

    if (post.author.toString() !== userId) {
        throw { status: 403, message: "Only the post owner can update this post" };
    }

    post.content = content;
    await post.save();
    return post;
};

export const deletePostService = async (postId: string, userId: string) => {
    if (!mongoose.Types.ObjectId.isValid(postId)) {
        throw { status: 400, message: "Invalid post ID" };
    }

    const post = await Post.findById(postId);
    if (!post) {
        throw { status: 404, message: "Post not found" };
    }

    if (post.author.toString() !== userId) {
        throw { status: 403, message: "Only the post owner can delete this post" };
    }

    await Comment.deleteMany({ post: postId });
    await post.deleteOne();
};
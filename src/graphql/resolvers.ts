import mongoose from "mongoose";
import { GraphQLError } from "graphql";
import User from "../models/user.model";
import  Post  from "../models/post.model";
import { Message } from "../models/message.model";
import { GraphQLContext, requireAuth } from "./context";

const ensureValidId = (id: string, fieldName = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new GraphQLError(`Invalid ${fieldName}`, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }
};

export const resolvers = {
  Query: {
    me: async (_: any, __: any, context: GraphQLContext) => {
      const authUser = requireAuth(context);
      const user = await User.findById(authUser.id).select("-password");
      if (!user) {
        throw new GraphQLError("User not found", {
          extensions: { code: "NOT_FOUND" },
        });
      }
      return user;
    },

    getUserProfile: async (
      _: any,
      { userId }: { userId: string },
      context: GraphQLContext
    ) => {
      requireAuth(context);
      ensureValidId(userId, "userId");

      const user = await User.findById(userId).select("-password");
      if (!user) {
        throw new GraphQLError("User not found", {
          extensions: { code: "NOT_FOUND" },
        });
      }
      return user;
    },

    getFeed: async (_: any, __: any, context: GraphQLContext) => {
      requireAuth(context);
      return Post.find().sort({ createdAt: -1 });
    },

    getPostById: async (
      _: any,
      { postId }: { postId: string },
      context: GraphQLContext
    ) => {
      requireAuth(context);
      ensureValidId(postId, "postId");

      const post = await Post.findById(postId);
      if (!post) {
        throw new GraphQLError("Post not found", {
          extensions: { code: "NOT_FOUND" },
        });
      }
      return post;
    },

    getChatHistory: async (
      _: any,
      { withUserId }: { withUserId: string },
      context: GraphQLContext
    ) => {
      const authUser = requireAuth(context);
      ensureValidId(withUserId, "withUserId");

      return Message.find({
        $or: [
          { sender: authUser.id, receiver: withUserId },
          { sender: withUserId, receiver: authUser.id },
        ],
      }).sort({ createdAt: 1 });
    },
  },

  Mutation: {
    createPost: async (
      _: any,
      { input }: { input: { content: string } },
      context: GraphQLContext
    ) => {
      const authUser = requireAuth(context);
      const content = input?.content?.trim();

      if (!content) {
        throw new GraphQLError("Post content cannot be empty", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      const post = await Post.create({
        content,
        author: authUser.id,
      });

      return post;
    },

    deletePost: async (
      _: any,
      { postId }: { postId: string },
      context: GraphQLContext
    ) => {
      const authUser = requireAuth(context);
      ensureValidId(postId, "postId");

      const post = await Post.findById(postId);
      if (!post) {
        throw new GraphQLError("Post not found", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      const ownerId =
        (post as any).author?.toString() || (post as any).user?.toString();
      if (ownerId !== authUser.id) {
        throw new GraphQLError("Not authorized to delete this post", {
          extensions: { code: "FORBIDDEN" },
        });
      }

      await Post.findByIdAndDelete(postId);
      return true;
    },
  },

  // Field Resolvers
  User: {
    id: (parent: any) => parent.id || parent._id?.toString(),
  userName: (parent: any) =>
  parent.username || parent.userName || parent.name || "Unknown User",
    createdAt: (parent: any) =>
      parent.createdAt ? new Date(parent.createdAt).toISOString() : null,
  },

  Post: {
    id: (parent: any) => parent.id || parent._id?.toString(),
    author: async (parent: any) => {
      const authorId = parent.author || parent.user;
      if (!authorId) return null;
      if (typeof authorId === "object" && authorId._id) return authorId;
      return User.findById(authorId).select("-password");
    },
    createdAt: (parent: any) =>
      parent.createdAt ? new Date(parent.createdAt).toISOString() : null,
    updatedAt: (parent: any) =>
      parent.updatedAt ? new Date(parent.updatedAt).toISOString() : null,
  },

  Message: {
    id: (parent: any) => parent.id || parent._id?.toString(),
    sender: async (parent: any) => {
      if (
        parent.sender &&
        typeof parent.sender === "object" &&
        parent.sender._id
      ) {
        return parent.sender;
      }
      return User.findById(parent.sender).select("-password");
    },
    receiver: async (parent: any) => {
      if (
        parent.receiver &&
        typeof parent.receiver === "object" &&
        parent.receiver._id
      ) {
        return parent.receiver;
      }
      return User.findById(parent.receiver).select("-password");
    },
    createdAt: (parent: any) =>
      parent.createdAt ? new Date(parent.createdAt).toISOString() : null,
  },
};
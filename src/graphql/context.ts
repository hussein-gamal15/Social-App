import jwt from "jsonwebtoken";
import { GraphQLError } from "graphql";
import  User  from "../models/user.model";

export interface GraphQLContext {
  user?: {
    id: string;
    role?: string;
  };
}

interface JwtPayload {
  id?: string;
  userId?: string;
  _id?: string;
  role?: string;
}

export const buildContext = async ({
  req,
}: {
  req: any;
}): Promise<GraphQLContext> => {
  const authHeader = req.headers?.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return {};
  }

  const token = authHeader.replace("Bearer ", "").trim();
  const secret = process.env.JWT_ACCESS_SECRET;

  if (!token || !secret) {
    return {};
  }

  try {
    const decoded = jwt.verify(token, secret) as JwtPayload;
    const userId = decoded.id || decoded.userId || decoded._id;

    if (!userId) return {};

    const user = await User.findById(userId).select("_id role");
    if (!user) return {};

    return {
      user: {
        id: user._id.toString(),
        role: (user as any).role,
      },
    };
  } catch {
    throw new GraphQLError("Invalid or expired token", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }
};

export const requireAuth = (context: GraphQLContext) => {
  if (!context.user?.id) {
    throw new GraphQLError("Authentication required", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }
  return context.user;
};
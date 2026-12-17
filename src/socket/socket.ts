import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { Message } from "../models/message.model";

interface JwtPayload {
  id?: string;
  userId?: string;
  _id?: string;
}

export const initSocket = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  // 1) Socket Authentication Middleware
  io.use((socket: Socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace("Bearer ", "");

      if (!token) {
        return next(new Error("Authentication error: Token missing"));
      }

      const secret = process.env.JWT_ACCESS_SECRET;
      if (!secret) {
        return next(new Error("Server error: JWT secret not configured"));
      }

      const decoded = jwt.verify(token, secret) as JwtPayload;
      const userId = decoded.id || decoded.userId || decoded._id;

      if (!userId) {
        return next(new Error("Authentication error: Invalid token payload"));
      }

      socket.data.userId = userId.toString();
      next();
    } catch {
      return next(new Error("Authentication error: Invalid or expired token"));
    }
  });

  // 2) Connection Handler
  io.on("connection", (socket: Socket) => {
    const userId: string = socket.data.userId;
    const personalRoom = `user:${userId}`;

    // Join personal room
    socket.join(personalRoom);
    console.log(`Socket connected: ${userId} joined room ${personalRoom}`);

    // Emit user_online
    socket.broadcast.emit("user_online", { userId });

    // 3) Direct Messaging & Persistence
    socket.on(
      "send_message",
      async (payload: { receiverId: string; content: string }) => {
        try {
          const { receiverId, content } = payload || {};
          if (!receiverId || !content || !content.trim()) {
            socket.emit("message_error", {
              message: "receiverId and content are required",
            });
            return;
          }

          // Save message in MongoDB first
          const savedMessage = await Message.create({
            sender: userId,
            receiver: receiverId,
            content: content.trim(),
          });

          const messageData = {
            id: savedMessage._id.toString(),
            sender: savedMessage.sender.toString(),
            receiver: savedMessage.receiver.toString(),
            content: savedMessage.content,
            isRead: savedMessage.isRead,
            createdAt: savedMessage.createdAt,
          };

          // Send strictly to receiver's personal room (never io.emit)
          io.to(`user:${receiverId}`).emit("new_message", messageData);

          // Acknowledge back to sender as well
          socket.emit("message_sent", messageData);
        } catch (err) {
          console.error("Error in send_message:", err);
          socket.emit("message_error", { message: "Failed to send message" });
        }
      }
    );

    // 4) Typing Event
    socket.on("typing", (payload: { receiverId: string; isTyping: boolean }) => {
      const { receiverId, isTyping } = payload || {};
      if (!receiverId) return;

      io.to(`user:${receiverId}`).emit("user_typing", {
        userId,
        isTyping: Boolean(isTyping),
      });
    });

    // 5) Disconnect
    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${userId}`);
      socket.broadcast.emit("user_offline", { userId });
    });
  });

  return io;
};
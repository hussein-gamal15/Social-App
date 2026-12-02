import express, { Application, Request, Response } from "express";
import cors from "cors";

import authRoutes from "./modules/auth/auth.routes";
import userRoutes from "./modules/user/user.routes";

const app: Application = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Test Route
app.get("/", (req: Request, res: Response) => {
    res.status(200).json({
        message: "Social App API is Running!"
    });
});

// Auth Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);


export default app;
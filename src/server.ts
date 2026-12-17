import http from "http";
import dotenv from "dotenv";
dotenv.config();
import { ApolloServerPluginCacheControlDisabled } from "@apollo/server/plugin/disabled";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import express from "express";
import app from "./app";
import connectDB from "./config/database";
import { typeDefs } from "./graphql/typeDefs";
import { resolvers } from "./graphql/resolvers";
import { buildContext } from "./graphql/context";
import { initSocket } from "./socket/socket";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1) Connect to MongoDB
    await connectDB();

    // 2) Setup Apollo Server (GraphQL)
    const apolloServer = new ApolloServer({
      typeDefs,
      resolvers,
    plugins: [ApolloServerPluginCacheControlDisabled()],
    });
    await apolloServer.start();

    app.use(
      "/graphql",
      express.json(),
      expressMiddleware(apolloServer, {
        context: buildContext,
      })
    );

    // 3) Create HTTP Server & Attach Socket.io
    const httpServer = http.createServer(app);
    initSocket(httpServer);

    // 4) Start Listening
    httpServer.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`GraphQL endpoint: http://localhost:${PORT}/graphql`);
      console.log(`Socket.io initialized and ready`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
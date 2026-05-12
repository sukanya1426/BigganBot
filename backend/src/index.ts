import http from "http";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/environment";
import { sequelize } from "./config/database";
import { errorHandler } from "./middleware/errorHandler";
import { rateLimiter } from "./middleware/rateLimiter";
import authRoutes from "./routes/auth";
import chatRoutes from "./routes/chat";
import historyRoutes from "./routes/history";
import { initModels } from "./models";
import { createSocketServer } from "./socket";
import { logger } from "./utils/logger";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));
app.use(rateLimiter);

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/history", historyRoutes);

app.use(errorHandler);

const server = http.createServer(app);
createSocketServer(server);

const start = async () => {
  try {
    initModels();
    await sequelize.authenticate();
    server.listen(env.port, () => {
      logger.info("server_started", { port: env.port });
    });
  } catch (error) {
    logger.error("startup_error", { error });
    process.exit(1);
  }
};

start();

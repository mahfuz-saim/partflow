import express from "express";
import cors from "cors";
import healthRouter from "./routes/health";

export function createApp() {
  const app = express();
  app.use(cors({ origin: "*" }));
  app.use(express.json());

  app.use("/api/health", healthRouter);

  return app;
}

export default createApp;

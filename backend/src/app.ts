import express from "express";
import cors from "cors";
import healthRouter from "./routes/health";
import demoRouter from "./routes/demo";
import officeRouter from "./routes/office";

export function createApp() {
  const app = express();
  app.use(cors({ origin: "*" }));
  app.use(express.json());

  app.use("/api/health", healthRouter);
  app.use("/api/demo", demoRouter);
  app.use("/api/office", officeRouter);

  return app;
}

export default createApp;

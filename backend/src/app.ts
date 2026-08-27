import express from "express";
import cors from "cors";
import healthRouter from "./routes/health";
import demoRouter from "./routes/demo";
import officeRouter from "./routes/office";
import vansRouter from "./routes/vans";
import jobsRouter from "./routes/jobs";
import partsRouter from "./routes/parts";

export function createApp() {
  const app = express();
  app.use(cors({ origin: "*" }));
  app.use(express.json());

  app.use("/api/health", healthRouter);
  app.use("/api/demo", demoRouter);
  app.use("/api/office", officeRouter);
  app.use("/api/vans", vansRouter);
  app.use("/api/jobs", jobsRouter);
  app.use("/api/parts", partsRouter);

  return app;
}

export default createApp;

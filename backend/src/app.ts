import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";
import { apiRouter } from "./routes";

export function createApp() {
  const app = express();

  // maxAge lets browsers skip the extra permission request before every call.
  app.use(cors({ origin: env.corsOrigin, credentials: true, maxAge: 86_400 }));
  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/api", apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

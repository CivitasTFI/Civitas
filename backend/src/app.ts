import cors from "cors";
import express from "express";
import crearRouter from "./routes";
import { notFound } from "./middlewares/not-found.middleware";
import { errorHandler } from "./middlewares/error-handler.middleware";

export function crearApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use("/api", crearRouter());

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const app = crearApp();

export default app;

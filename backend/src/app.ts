import cors from "cors";
import express from "express";
import crearRouter from "./routes";
import { notFound } from "./middlewares/not-found.middleware";
import { errorHandler } from "./middlewares/error-handler.middleware";
import { successResponse } from "./utils/http-response";

export function crearApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/", (_req, res) => {
    res.status(200).json(successResponse({
      servicio: "Civitas API",
      mensaje: "El servidor está en ejecución",
      health: "/api/health",
    }));
  });

  app.use("/api", crearRouter());

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const app = crearApp();

export default app;

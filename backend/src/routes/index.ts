import { Router } from "express";
import healthRouter from "./health.routes";
import crearUnidadRouter from "./unidad.routes";

export default function crearRouter() {
  const router = Router();

  router.use("/health", healthRouter);
  router.use("/unidades", crearUnidadRouter());

  return router;
}

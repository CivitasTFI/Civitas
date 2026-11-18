import { Router } from "express";
import healthRouter from "./health.routes";
import unidadRouter from "./unidad-funcional.routes";
import profesionalRouter from "./profesional.routes";
import residenteRouter from "./residente.routes";
import consorcioRouter from "./consorcio.routes";
import reclamosRouter from "./reclamos.routes";

export default function crearRouter() {
  const router = Router();

  router.use("/health", healthRouter);
  router.use("/unidades", unidadRouter);
  router.use("/profesionales", profesionalRouter);
  router.use("/residentes", residenteRouter);
  router.use("/consorcios", consorcioRouter);
  router.use("/reclamos", reclamosRouter);
  
  return router;
}

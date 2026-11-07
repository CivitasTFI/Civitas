import { Router } from "express";
import healthRouter from "./health.routes";
import profesionalRouter from "./profesional.routes";
import unidadRouter from "./unidad-funcional.routes";
import residenteRouter from "./residente.routes";

const router = Router();

router.use("/health", healthRouter);
router.use("/profesionales", profesionalRouter);
router.use("/unidades", unidadRouter);
router.use("/residentes", residenteRouter);

export default router;

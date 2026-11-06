import { Router } from "express";
import healthRouter from "./health.routes";
import profesionalRouter from "./profesional.routes";
import unidadRouter from "./unidad.routes";

const router = Router();

router.use("/health", healthRouter);
router.use("/profesionales", profesionalRouter);
router.use("/unidades", unidadRouter);

export default router;

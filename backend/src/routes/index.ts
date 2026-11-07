import { Router } from "express";
import healthRouter from "./health.routes";
import unidadRouter from "./unidad-funcional.routes";

const router = Router();

router.use("/health", healthRouter);
router.use("/unidades", unidadRouter);

export default router;

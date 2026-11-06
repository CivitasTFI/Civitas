import { Router } from "express";
import healthRouter from "./health.routes";
import profesionalRouter from "./profesional.routes";

const router = Router();

router.use("/health", healthRouter);
router.use("/profesionales", profesionalRouter);

export default router;

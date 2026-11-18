import { Router } from "express";
import { ReclamosController } from "../controllers/reclamos.controller";
import { ReclamoService } from "../services/reclamos.service";
import { crearReclamoSchema } from "../validators/reclamos.schema";
import { validateBody } from "../middlewares/validate-body.middleware";

import { MockReclamoRepository } from "../repositories/mock-reclamo.repository";
export const reclamoRepository = new MockReclamoRepository();

const service = new ReclamoService(reclamoRepository);

const controller = new ReclamosController(service);

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);

export default router;
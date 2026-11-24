import { Router } from "express";
import { ReclamosController } from "../controllers/reclamo.controller";
import { ReclamoService } from "../services/reclamo.service";
import { actualizarReclamoSchema, crearReclamoSchema, reemplazarReclamoSchema } from "../validators/reclamo.schema";
import { validateBody } from "../middlewares/validate-body.middleware";

import { MockReclamoRepository } from "../repositories/mock-reclamo.repository";
export const reclamoRepository = new MockReclamoRepository();

const service = new ReclamoService(reclamoRepository);

const controller = new ReclamosController(service);

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", validateBody(crearReclamoSchema), controller.crear);
router.put("/:id", validateBody(reemplazarReclamoSchema), controller.actualizar);
router.patch("/:id", validateBody(actualizarReclamoSchema), controller.actualizar);
router.delete("/:id", controller.eliminar);

export default router;
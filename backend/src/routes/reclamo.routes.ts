import { Router } from "express";
import { ReclamosController } from "../controllers/reclamo.controller";
import { reclamoRepository } from "../repositories/mock-reclamo-unidad.repository";
import { ReclamoService } from "../services/reclamo.service";
import { actualizarReclamoSchema, crearReclamoSchema } from "../validators/reclamo.schema";
import { validateBody } from "../middlewares/validate-body.middleware";

export { reclamoRepository };

const service = new ReclamoService(reclamoRepository);

const controller = new ReclamosController(service);

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", validateBody(crearReclamoSchema), controller.crear);
router.patch("/:id", validateBody(actualizarReclamoSchema), controller.actualizar);
router.delete("/:id", controller.eliminar);

export default router;

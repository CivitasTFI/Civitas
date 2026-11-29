import { Router } from "express";
import { UnidadFuncionalController } from "../controllers/unidad-funcional.controller";
import { validateBody } from "../middlewares/validate-body.middleware";
import {
  ejecutarEscrituraReclamoUnidad,
  reclamoRepository,
  unidadFuncionalRepository,
} from "../repositories/mock-reclamo-unidad.repository";
import { MockUnidadFuncionalReferenciasRepository } from "../repositories/mock-unidad-funcional-referencias.repository";
import { UnidadFuncionalService } from "../services/unidad-funcional.service";
import {
  actualizarUnidadSchema,
  crearUnidadSchema,
  reemplazarUnidadSchema,
} from "../validators/unidad-funcional.schema";

export { unidadFuncionalRepository };
const referencias = new MockUnidadFuncionalReferenciasRepository(reclamoRepository);
const service = new UnidadFuncionalService(unidadFuncionalRepository, referencias);
const controller = new UnidadFuncionalController(service);
const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", validateBody(crearUnidadSchema), controller.crear);
router.put("/:id", validateBody(reemplazarUnidadSchema), controller.reemplazar);
router.patch("/:id", validateBody(actualizarUnidadSchema), controller.actualizar);
router.delete("/:id", (req, res, next) =>
  ejecutarEscrituraReclamoUnidad(() => controller.eliminar(req, res, next)),
);

export default router;

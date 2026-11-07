import { Router } from "express";
import { UnidadFuncionalController } from "../controllers/unidad-funcional.controller";
import { validateBody } from "../middlewares/validate-body.middleware";
import { MockUnidadFuncionalReferenciasRepository } from "../repositories/mock-unidad-funcional-referencias.repository";
import { MockUnidadFuncionalRepository } from "../repositories/mock-unidad-funcional.repository";
import { UnidadFuncionalService } from "../services/unidad-funcional.service";
import {
  actualizarUnidadSchema,
  crearUnidadSchema,
  reemplazarUnidadSchema,
} from "../validators/unidad-funcional.schema";

export default function crearUnidadRouter() {
  const repository = new MockUnidadFuncionalRepository();
  const referencias = new MockUnidadFuncionalReferenciasRepository();
  const service = new UnidadFuncionalService(repository, referencias);
  const controller = new UnidadFuncionalController(service);
  const router = Router();

  router.get("/", controller.listar);
  router.get("/:id", controller.obtenerPorId);
  router.post("/", validateBody(crearUnidadSchema), controller.crear);
  router.put("/:id", validateBody(reemplazarUnidadSchema), controller.reemplazar);
  router.patch("/:id", validateBody(actualizarUnidadSchema), controller.actualizar);
  router.delete("/:id", controller.eliminar);

  return router;
}

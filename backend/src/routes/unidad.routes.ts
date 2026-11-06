import { Router } from "express";
import { UnidadFuncionalController } from "../controllers/UnidadFuncionalController";
import { validateBody } from "../middlewares/validateBody";
import { MockUnidadFuncionalReferenciasRepository } from "../repositories/MockUnidadFuncionalReferenciasRepository";
import { MockUnidadFuncionalRepository } from "../repositories/MockUnidadFuncionalRepository";
import { UnidadFuncionalService } from "../services/UnidadFuncionalService";
import {
  actualizarUnidadSchema,
  crearUnidadSchema,
  reemplazarUnidadSchema,
} from "../validators/unidad.schema";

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

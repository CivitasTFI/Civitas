import { Router } from "express";
import { MockResidenteRepository } from "../repositories/mock-residente.repository";
import { ResidenteService } from "../services/residente.service";
import { ResidenteController } from "../controllers/residente.controller";
import { validateBody } from "../middlewares/validate-body.middleware";
import {
  crearResidenteSchema,
  actualizarResidenteSchema,
} from "../validators/residente.schema";

const router = Router();
const repository = new MockResidenteRepository();
const service = new ResidenteService(repository);
const controller = new ResidenteController(service);

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", validateBody(crearResidenteSchema), controller.crear);
router.put("/:id", validateBody(actualizarResidenteSchema), controller.actualizar);
router.delete("/:id", controller.eliminar);

export default router;

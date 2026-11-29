import { Router } from "express";
import { ProfesionalController } from "../controllers/profesional.controller";
import { ProfesionalService } from "../services/profesional.service";
import { MockProfesionalRepository } from "../repositories/mock-profesional.repository";
import { validateBody } from "../middlewares/validate-body.middleware";
import {
  actualizarProfesionalSchema,
  crearProfesionalSchema,
  reemplazarProfesionalSchema,
} from "../validators/profesional.schema";

const repository = new MockProfesionalRepository();
const service = new ProfesionalService(repository);
const controller = new ProfesionalController(service);

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", validateBody(crearProfesionalSchema), controller.crear);
router.put("/:id", validateBody(reemplazarProfesionalSchema), controller.reemplazar);
router.patch("/:id", validateBody(actualizarProfesionalSchema), controller.actualizar);
router.delete("/:id", controller.eliminar);

export default router;

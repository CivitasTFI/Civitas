import { Router } from "express";
import { MockResidenteRepository } from "../repositories/mock-residente.repository";
import { ResidenteService } from "../services/residente.service";
import { ResidenteController } from "../controllers/residente.controller";
import { validarResidente } from "../validators/residente.schema";

const router = Router();
const repository = new MockResidenteRepository();
const service = new ResidenteService(repository);
const controller = new ResidenteController(service);

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", (req, _res, next) => {
  try {
    req.body = validarResidente(req.body, false);
    next();
  } catch (error) {
    next(error);
  }
}, controller.crear);
router.put("/:id", (req, _res, next) => {
  try {
    req.body = validarResidente(req.body, true);
    next();
  } catch (error) {
    next(error);
  }
}, controller.actualizar);
router.delete("/:id", controller.eliminar);

export default router;

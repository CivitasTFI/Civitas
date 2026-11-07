import { Router } from "express";
import { UnidadFuncionalController } from "../controllers/unidad-funcional.controller";
import { MockUnidadFuncionalRepository } from "../repositories/mock-unidad-funcional.repository";
import { UnidadFuncionalService } from "../services/unidad-funcional.service";

const repository = new MockUnidadFuncionalRepository();
const service = new UnidadFuncionalService(repository);
const controller = new UnidadFuncionalController(service);
const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);

export default router;

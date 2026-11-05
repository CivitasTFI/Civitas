import { Router } from "express";
import { UnidadFuncionalController } from "../controllers/UnidadFuncionalController";
import { MockUnidadFuncionalReferenciasRepository } from "../repositories/MockUnidadFuncionalReferenciasRepository";
import { MockUnidadFuncionalRepository } from "../repositories/MockUnidadFuncionalRepository";
import { UnidadFuncionalService } from "../services/UnidadFuncionalService";

const repository = new MockUnidadFuncionalRepository();
const referencias = new MockUnidadFuncionalReferenciasRepository();
const service = new UnidadFuncionalService(repository, referencias);
const controller = new UnidadFuncionalController(service);
const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);

export default router;

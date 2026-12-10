import { Router } from "express";
import { ReclamosController } from "../controllers/reclamo.controller";
import {
    ejecutarEscrituraReclamoUnidad,
    reclamoRepository,
    unidadFuncionalRepository,
    consorcioRepository,
} from "../repositories/mock-reclamo-unidad.repository";
import { ReclamoService } from "../services/reclamo.service";
import { actualizarReclamoSchema, crearReclamoSchema } from "../validators/reclamo.schema";
import { validateBody } from "../middlewares/validate-body.middleware";

export { reclamoRepository };

const service = new ReclamoService(reclamoRepository, unidadFuncionalRepository, consorcioRepository);

const controller = new ReclamosController(service);

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", validateBody(crearReclamoSchema), (req, res, next) =>
    ejecutarEscrituraReclamoUnidad(() => controller.crear(req, res, next)),
);
router.patch("/:id", validateBody(actualizarReclamoSchema), (req, res, next) =>
    ejecutarEscrituraReclamoUnidad(() => controller.actualizar(req, res, next)),
);
router.delete("/:id", (req, res, next) =>
    ejecutarEscrituraReclamoUnidad(() => controller.eliminar(req, res, next)),
);

export default router;

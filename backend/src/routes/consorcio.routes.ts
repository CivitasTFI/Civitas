import { Router } from "express";
import { ConsorcioController } from "../controllers/consorcio.controller";
import { ConsorcioService } from "../services/consorcio.service";
import {
  actualizarConsorcioSchema,
  crearConsorcioSchema,
  reemplazarConsorcioSchema,
} from "../validators/consorcio.schema";
import { validateBody } from "../middlewares/validate-body.middleware";

// 👇 FASE 1: Usamos el Mock para la entrega del 30/11
import { MockConsorcioRepository } from "../repositories/mock-consorcio.repository";
export const consorcioRepository = new MockConsorcioRepository();

// 👇 FASE 2: Para conectar PostgreSQL en el futuro, SOLO cambiamos esa línea por:
// import { PrismaConsorcioRepository } from "../repositories/prisma-consorcio.repository";
// const repository = new PrismaConsorcioRepository();

const service = new ConsorcioService(consorcioRepository);
const controller = new ConsorcioController(service);

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", validateBody(crearConsorcioSchema), controller.crear);
router.put("/:id", validateBody(reemplazarConsorcioSchema), controller.actualizar);
router.patch("/:id", validateBody(actualizarConsorcioSchema), controller.actualizar);
router.delete("/:id", controller.eliminar);

export default router;

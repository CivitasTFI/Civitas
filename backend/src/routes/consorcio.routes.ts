import { Router } from "express";
import { ConsorcioController } from "../controllers/consorcio.controller";
import { ConsorcioService } from "../services/consorcio.service";
import { crearConsorcioSchema } from "../validators/consorcio.schema";
import { AppError } from "../utils/app.error";

// 👇 FASE 1: Usamos el Mock para la entrega del 30/11
import { MockConsorcioRepository } from "../repositories/mock-consorcio.repository";
const repository = new MockConsorcioRepository();

// 👇 FASE 2: Para conectar PostgreSQL en el futuro, SOLO cambiamos esa línea por:
// import { PrismaConsorcioRepository } from "../repositories/prisma-consorcio.repository";
// const repository = new PrismaConsorcioRepository();

const service = new ConsorcioService(repository);
const controller = new ConsorcioController(service);

const router = Router();

router.get("/", controller.listar);
router.get("/:id", controller.obtenerPorId);
router.post("/", (req, _res, next) => {
  const resultado = crearConsorcioSchema.safeParse(req.body);

  if (!resultado.success) {
    next(new AppError(400, "INVALID_BODY", "Datos de consorcio inválidos", resultado.error.issues));
    return;
  }

  req.body = resultado.data;
  next();
}, controller.crear);

export default router;

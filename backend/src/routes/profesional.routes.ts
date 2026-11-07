import { Router } from "express";
import { ProfesionalController } from "../controllers/profesional.controller";
import { ProfesionalService } from "../services/profesional.service";
import { MockProfesionalRepository } from "../repositories/mock-profesional.repository";

const repository = new MockProfesionalRepository();
const service = new ProfesionalService(repository);
const controller = new ProfesionalController(service);

const router = Router();

router.get('/', controller.listar);
router.get('/:id', controller.obtenerPorId);

export default router;

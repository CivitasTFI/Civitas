import { Router } from "express";
import { ProfesionalController } from "../controllers/profesionalController";
import { ProfesionalService } from "../services/profesionalService";
import { MockProfesionalRepository } from "../repositories/MockProfesionalRepository";

const repository = new MockProfesionalRepository();
const service = new ProfesionalService(repository);
const controller = new ProfesionalController(service);

const router = Router();

router.get('/', controller.getProfesionals);
router.get('/:id', controller.getProfesionalById);

export default router;
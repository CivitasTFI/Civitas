import { Router } from 'express';
import { ResidenteMockRepository } from '../repositories/ResidenteMockRepository';
import { ResidenteService } from '../services/ResidenteService';
import { ResidenteController } from '../controllers/ResidenteController';

const router = Router();

const residenteRepository = new ResidenteMockRepository();
const residenteService = new ResidenteService(residenteRepository);
const residenteController = new ResidenteController(residenteService);

// GET /api/residentes
router.get('/', residenteController.getResidentes);

// GET /api/residentes/:id
router.get('/:id', residenteController.getResidenteById);

router.post('/', residenteController.crearResidente);
router.put('/:id', residenteController.actualizarResidente);
router.delete('/:id', residenteController.eliminarResidente);

export default router;
import { Request, Response } from 'express';
import { ResidenteService } from '../services/ResidenteService';

export class ResidenteController {
  constructor(private residenteService: ResidenteService) {}

  public getResidentes = async (req: Request, res: Response): Promise<void> => {
    try {
      const residentes = await this.residenteService.obtenerTodos();
      res.status(200).json({
        success: true,
        data: residentes.map((r) => r.toJSON())
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  };

    public getResidenteById = async (
    req: Request<{ id: string }>, 
    res: Response
    ): Promise<void> => {
        try {
            const id = parseInt(req.params.id, 10);
            if (isNaN(id)) {
            res.status(400).json({ success: false, message: 'El parámetro ID debe ser un número' });
            return;
            }

            const residente = await this.residenteService.obtenerPorId(id);

            if (!residente) {
            res.status(404).json({ success: false, message: 'Residente no encontrado' });
            return;
            }

            res.status(200).json({
            success: true,
            data: residente.toJSON()
            });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    };
    public crearResidente = async (req: Request, res: Response): Promise<void> => {
      try {
        const nuevo = await this.residenteService.crear(req.body);
        res.status(201).json({ success: true, data: nuevo.toJSON() });
      } catch (error: any) {
        res.status(400).json({ success: false, message: error.message });
      }
    };

    public actualizarResidente = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
      try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
          res.status(400).json({ success: false, message: 'El ID debe ser un número.' });
          return;
        }
        const actualizado = await this.residenteService.actualizar(id, req.body);
        if (!actualizado) {
          res.status(404).json({ success: false, message: 'Residente no encontrado.' });
          return;
        }
        res.status(200).json({ success: true, data: actualizado.toJSON() });
      } catch (error: any) {
        res.status(400).json({ success: false, message: error.message });
      }
    };

    public eliminarResidente = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
      try {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) {
          res.status(400).json({ success: false, message: 'El ID debe ser un número.' });
          return;
        }
        const eliminado = await this.residenteService.eliminar(id);
        if (!eliminado) {
          res.status(404).json({ success: false, message: 'Residente no encontrado.' });
          return;
        }
        res.status(200).json({ success: true, message: 'Residente eliminado correctamente.' });
      } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
      }
    };
};
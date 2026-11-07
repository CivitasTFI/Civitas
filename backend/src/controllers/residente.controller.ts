import type { Request, Response, NextFunction } from "express";
import type { ResidenteService } from "../services/residente.service";
import { successResponse } from "../utils/http-response";
import { AppError } from "../utils/app.error";

export class ResidenteController {
  constructor(private service: ResidenteService) {}

  listar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resultado = await this.service.obtenerTodos();
      res.status(200).json(successResponse(resultado.map((residente) => residente.toJSON())));
    } catch (error) {
      next(error);
    }
  };

  obtenerPorId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resultado = await this.service.obtenerPorId(this.leerId(req));
      res.status(200).json(successResponse(resultado.toJSON()));
    } catch (error) {
      next(error);
    }
  };

  crear = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resultado = await this.service.crear(req.body);
      res.status(201).json(successResponse(resultado.toJSON()));
    } catch (error) {
      next(error);
    }
  };

  actualizar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resultado = await this.service.actualizar(this.leerId(req), req.body);
      res.status(200).json(successResponse(resultado.toJSON()));
    } catch (error) {
      next(error);
    }
  };

  eliminar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.service.eliminar(this.leerId(req));
      res.status(200).json(successResponse({ message: "Residente eliminado correctamente." }));
    } catch (error) {
      next(error);
    }
  };

  private leerId(req: Request): number {
    const rawId = req.params.id;
    const id = Number(rawId);
    if (typeof rawId !== "string" || !/^\d+$/.test(rawId) ||
        !Number.isSafeInteger(id) || id <= 0) {
      throw new AppError(400, "INVALID_ID", "El ID debe ser un entero seguro positivo");
    }
    return id;
  }
}

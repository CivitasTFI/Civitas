import type { NextFunction, Request, Response } from "express";
import type { UnidadFuncionalService } from "../services/UnidadFuncionalService";
import { AppError } from "../utils/AppError";
import { successResponse } from "../utils/httpResponse";

export class UnidadFuncionalController {
  constructor(private service: UnidadFuncionalService) {}

  obtenerPorId = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const rawId = req.params.id;
      const id = Number(rawId);

      if (
        typeof rawId !== "string" ||
        !/^\d+$/.test(rawId) ||
        !Number.isSafeInteger(id) ||
        id <= 0
      ) {
        throw new AppError(400, "INVALID_ID", "El ID debe ser un entero seguro positivo");
      }

      const unidad = await this.service.obtenerPorId(id);
      res.status(200).json(successResponse(unidad));
    } catch (error) {
      next(error);
    }
  };
}

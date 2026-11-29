import type { NextFunction, Request, Response } from "express";
import type { UnidadFuncionalQuery } from "../repositories/unidad-funcional.repository";
import type { UnidadFuncionalService } from "../services/unidad-funcional.service";
import { AppError } from "../utils/app.error";
import { successResponse } from "../utils/http-response";

export class UnidadFuncionalController {
  constructor(private service: UnidadFuncionalService) {}

  crear = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const unidad = await this.service.crear(req.body);
      res.status(201).json(successResponse(unidad));
    } catch (error) {
      next(error);
    }
  };

  reemplazar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = this.leerId(req.params.id);
      const unidad = await this.service.reemplazar(id, req.body);
      res.status(200).json(successResponse(unidad));
    } catch (error) {
      next(error);
    }
  };

  actualizar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = this.leerId(req.params.id);
      const unidad = await this.service.actualizar(id, req.body);
      res.status(200).json(successResponse(unidad));
    } catch (error) {
      next(error);
    }
  };

  eliminar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = this.leerId(req.params.id);
      const unidad = await this.service.eliminar(id);
      res.status(200).json(successResponse(unidad));
    } catch (error) {
      next(error);
    }
  };

  listar = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const query = req.query;
      const sortBy = this.leerParametro(query, "sortBy");
      const order = this.leerParametro(query, "order");

      if (sortBy !== undefined && sortBy !== "id" && sortBy !== "consorcio_id") {
        throw new AppError(400, "INVALID_QUERY", "sortBy debe ser id o consorcio_id");
      }

      if (order !== undefined && order !== "asc" && order !== "desc") {
        throw new AppError(400, "INVALID_QUERY", "order debe ser asc o desc");
      }

      const resultado = await this.service.obtenerTodos({
        page: this.leerEntero(query, "page"),
        limit: this.leerEntero(query, "limit"),
        sortBy,
        order,
        consorcio_id: this.leerEntero(query, "consorcio_id"),
        piso_dpto: this.leerParametro(query, "piso_dpto"),
      });

      res.status(200).json(successResponse(resultado));
    } catch (error) {
      next(error);
    }
  };

  obtenerPorId = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = this.leerId(req.params.id);
      const unidad = await this.service.obtenerPorId(id);
      res.status(200).json(successResponse(unidad));
    } catch (error) {
      next(error);
    }
  };

  private leerId(rawId: Request["params"]["id"]): number {
    const id = Number(rawId);

    if (
      typeof rawId !== "string" ||
      !/^\d+$/.test(rawId) ||
      !Number.isSafeInteger(id) ||
      id <= 0
    ) {
      throw new AppError(400, "INVALID_ID", "El ID debe ser un entero seguro positivo");
    }

    return id;
  }

  private leerParametro(
    query: Request["query"],
    nombre: keyof UnidadFuncionalQuery
  ): string | undefined {
    const valor = query[nombre];

    if (
      Object.keys(query).some((clave) => clave.startsWith(`${nombre}[`)) ||
      (valor !== undefined && typeof valor !== "string")
    ) {
      throw new AppError(
        400,
        "INVALID_QUERY",
        `El parámetro ${nombre} debe tener un único valor de texto`
      );
    }

    return valor;
  }

  private leerEntero(
    query: Request["query"],
    nombre: "page" | "limit" | "consorcio_id"
  ): number | undefined {
    const valor = this.leerParametro(query, nombre);
    if (valor === undefined) return undefined;

    const numero = Number(valor);
    if (!/^\d+$/.test(valor) || !Number.isSafeInteger(numero) || numero <= 0) {
      throw new AppError(
        400,
        "INVALID_QUERY",
        `El parámetro ${nombre} debe ser un entero seguro positivo`
      );
    }

    return numero;
  }
}

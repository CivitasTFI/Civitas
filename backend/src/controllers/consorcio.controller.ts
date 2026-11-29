import type { NextFunction, Request, Response } from "express";
import type { ConsorcioQuery } from "../repositories/consorcio.repository";
import type { ConsorcioService } from "../services/consorcio.service";
import { successResponse } from "../utils/http-response";
import { AppError } from "../utils/app.error";

export class ConsorcioController {
  constructor(private service: ConsorcioService) {}

  // POST /api/consorcios
  crear = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resultado = await this.service.crear(req.body);
      res.status(201).json(successResponse(resultado));
    } catch (error) {
      next(error); // El middleware errorHandler se encarga del formato del error
    }
  };

  // GET /api/consorcios
  listar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = req.query;
      const sortBy = this.leerParametro(query, "sortBy");
      const order = this.leerParametro(query, "order");

      if (sortBy !== undefined && sortBy !== "id" && sortBy !== "numero") {
        throw new AppError(400, "INVALID_QUERY", "sortBy debe ser id o numero");
      }

      if (order !== undefined && order !== "asc" && order !== "desc") {
        throw new AppError(400, "INVALID_QUERY", "order debe ser asc o desc");
      }

      const lista = await this.service.obtenerTodos({
        page: this.leerEntero(query, "page"),
        limit: this.leerEntero(query, "limit"),
        sortBy,
        order,
        nombre: this.leerParametro(query, "nombre"),
        calle: this.leerParametro(query, "calle"),
        ciudad: this.leerParametro(query, "ciudad"),
      });
      res.status(200).json(successResponse(lista));
    } catch (error) {
      next(error);
    }
  };

  // GET /api/consorcios/:id
  obtenerPorId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = this.leerId(req.params.id);

      const resultado = await this.service.obtenerPorId(id);
      res.status(200).json(successResponse(resultado));
    } catch (error) {
      next(error);
    }
  };

  // PUT/PATCH /api/consorcios/:id
  actualizar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = this.leerId(req.params.id);

      const resultado = await this.service.actualizar(id, req.body);
      res.status(200).json(successResponse(resultado));
    } catch (error) {
      next(error);
    }
  };

  // DELETE /api/consorcios/:id
  eliminar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const id = this.leerId(req.params.id);

      await this.service.eliminar(id);
      res.status(200).json(successResponse({ mensaje: "Consorcio eliminado" }));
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
    nombre: keyof ConsorcioQuery,
  ): string | undefined {
    const valor = query[nombre];

    if (
      Object.keys(query).some((clave) => clave.startsWith(`${nombre}[`)) ||
      (valor !== undefined && typeof valor !== "string")
    ) {
      throw new AppError(
        400,
        "INVALID_QUERY",
        `El parámetro ${nombre} debe tener un único valor de texto`,
      );
    }

    return valor;
  }

  private leerEntero(
    query: Request["query"],
    nombre: "page" | "limit",
  ): number | undefined {
    const valor = this.leerParametro(query, nombre);
    if (valor === undefined) return undefined;

    const numero = Number(valor);
    if (!/^\d+$/.test(valor) || !Number.isSafeInteger(numero) || numero <= 0) {
      throw new AppError(
        400,
        "INVALID_QUERY",
        `El parámetro ${nombre} debe ser un entero seguro positivo`,
      );
    }

    return numero;
  }
}

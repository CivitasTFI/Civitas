import type { Request, Response, NextFunction } from "express";
import type { ResidenteService } from "../services/residente.service";
import type { ResidenteOrder } from "../types/residente-list-query.types";
import { successResponse } from "../utils/http-response";
import { AppError } from "../utils/app.error";

const maximoPorPagina = 100;

export class ResidenteController {
  constructor(private service: ResidenteService) {}

  listar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const resultado = await this.service.obtenerTodos({
        page: this.leerEnteroPaginacion(req.query, "page", 1),
        limit: this.leerEnteroPaginacion(req.query, "limit", 10),
        nombre: this.leerTextoOpcional(req.query, "nombre"),
        apellido: this.leerTextoOpcional(req.query, "apellido"),
        dni: this.leerTextoOpcional(req.query, "dni"),
        order: this.leerOrden(req.query),
      });

      res.status(200).json(
        successResponse({
          data: resultado.data.map((residente) => residente.toJSON()),
          meta: resultado.meta,
        })
      );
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

  private leerEnteroPaginacion(
    query: Request["query"],
    nombre: "page" | "limit",
    predeterminado: number
  ): number {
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

    if (valor === undefined) return predeterminado;

    const numero = Number(valor);
    if (!/^\d+$/.test(valor) || !Number.isSafeInteger(numero) || numero <= 0) {
      throw new AppError(
        400,
        "INVALID_QUERY",
        `El parámetro ${nombre} debe ser un entero seguro positivo`
      );
    }

    if (nombre === "limit" && numero > maximoPorPagina) {
      throw new AppError(
        400,
        "INVALID_QUERY",
        `El parámetro limit no debe superar ${maximoPorPagina}`
      );
    }

    return numero;
  }

  private leerTextoOpcional(
    query: Request["query"],
    nombre: "nombre" | "apellido" | "dni"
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

    if (valor === undefined) return undefined;
    const limpio = valor.trim();
    return limpio.length > 0 ? limpio : undefined;
  }

  private leerOrden(query: Request["query"]): ResidenteOrder {
    const valor = query.order;

    if (
      Object.keys(query).some((clave) => clave.startsWith("order[")) ||
      (valor !== undefined && typeof valor !== "string")
    ) {
      throw new AppError(
        400,
        "INVALID_QUERY",
        "El parámetro order debe tener un único valor de texto"
      );
    }

    if (valor === undefined || valor.trim() === "") return "asc";

    const normalizado = valor.trim().toLowerCase();
    if (normalizado !== "asc" && normalizado !== "desc") {
      throw new AppError(
        400,
        "INVALID_QUERY",
        "El parámetro order debe ser asc o desc"
      );
    }

    return normalizado;
  }
}
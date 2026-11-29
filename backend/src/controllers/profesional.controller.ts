import type { NextFunction, Request, Response } from "express";
import type { ProfesionalService } from "../services/profesional.service";
import type { ProfesionalListQuery } from "../types/profesional-list-query.types";
import { AppError } from "../utils/app.error";
import { successResponse } from "../utils/http-response";

const maximoPorPagina = 100;

type ParametroTextoListado = Exclude<keyof ProfesionalListQuery, "page" | "limit">;

export class ProfesionalController {
    constructor(private readonly profesionalService: ProfesionalService) {}

    listar = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const query = req.query;
            const sortBy = this.leerParametro(query, "sortBy");
            const order = this.leerParametro(query, "order");

            if (sortBy !== undefined && sortBy !== "id") {
                throw new AppError(400, "INVALID_QUERY", "sortBy debe ser id");
            }

            if (order !== undefined && order !== "asc" && order !== "desc") {
                throw new AppError(400, "INVALID_QUERY", "order debe ser asc o desc");
            }

            const listado: ProfesionalListQuery = {
                page: this.leerEnteroPaginacion(req.query, "page", 1),
                limit: this.leerEnteroPaginacion(req.query, "limit", 10),
                nombre: this.leerParametro(query, "nombre"),
                apellido: this.leerParametro(query, "apellido"),
                especialidad: this.leerParametro(query, "especialidad"),
                matricula: this.leerParametro(query, "matricula"),
            };
            if (sortBy === "id") listado.sortBy = "id";
            if (order === "asc" || order === "desc") listado.order = order;

            const result = await this.profesionalService.obtenerTodos(listado);
            res.status(200).json(
                successResponse({
                    data: result.data.map((p) => p.toJSON()),
                    meta: result.meta,
                }),
            );
        } catch (error) {
            next(error);
        }
    };

    obtenerPorId = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const profesional = await this.profesionalService.obtenerPorId(this.leerId(req));
            res.status(200).json(successResponse(profesional.toJSON()));
        } catch (error) {
            next(error);
        }
    };

    crear = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const profesional = await this.profesionalService.crear(req.body);
            res.status(201).json(successResponse(profesional.toJSON()));
        } catch (error) {
            next(error);
        }
    };

    reemplazar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const profesional = await this.profesionalService.reemplazar(this.leerId(req), req.body);
            res.status(200).json(successResponse(profesional.toJSON()));
        } catch (error) {
            next(error);
        }
    };

    actualizar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const profesional = await this.profesionalService.actualizar(this.leerId(req), req.body);
            res.status(200).json(successResponse(profesional.toJSON()));
        } catch (error) {
            next(error);
        }
    };

    eliminar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            await this.profesionalService.eliminar(this.leerId(req));
            res.status(200).json(successResponse({ message: "Profesional eliminado correctamente." }));
        } catch (error) {
            next(error);
        }
    };

    private leerId(req: Request): number {
        const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const id = Number(rawId);
        if (typeof rawId !== "string" || !/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
            throw new AppError(400, "INVALID_ID", "El ID debe ser un entero seguro positivo");
        }
        return id;
    };

    private leerParametro(
        query: Request["query"],
        nombre: ParametroTextoListado,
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

    private leerEnteroPaginacion(
        query: Request["query"],
        nombre: "page" | "limit",
        predeterminado: number,
    ): number {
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

        if (valor === undefined) return predeterminado;

        const numero = Number(valor);
        if (!/^\d+$/.test(valor) || !Number.isSafeInteger(numero) || numero <= 0) {
            throw new AppError(
                400,
                "INVALID_QUERY",
                `El parámetro ${nombre} debe ser un entero seguro positivo`,
            );
        }

        if (nombre === "limit" && numero > maximoPorPagina) {
            throw new AppError(
                400,
                "INVALID_QUERY",
                `El parámetro limit no debe superar ${maximoPorPagina}`,
            );
        }

        return numero;
    }
}
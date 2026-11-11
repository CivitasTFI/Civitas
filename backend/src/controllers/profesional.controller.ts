import type { NextFunction, Request, Response } from "express";
import type { ProfesionalService } from "../services/profesional.service";
import { AppError } from "../utils/app.error";
import { successResponse } from "../utils/http-response";

const maximoPorPagina = 100;

export class ProfesionalController {
    constructor(private readonly profesionalService: ProfesionalService) {}

    listar = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const result = await this.profesionalService.obtenerTodos({
                page: this.leerEnteroPaginacion(req.query, "page", 1),
                limit: this.leerEnteroPaginacion(req.query, "limit", 10),
            });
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
            const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            const profesional = await this.profesionalService.obtenerPorId(Number(id));
            res.status(200).json(successResponse(profesional.toJSON()));
        } catch (error) {
            next(error);
        }
    };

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

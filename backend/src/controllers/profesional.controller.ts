import type { NextFunction, Request, Response } from "express";
import type { ProfesionalService } from "../services/profesional.service";
import { successResponse } from "../utils/http-response";

export class ProfesionalController {
    constructor(private readonly profesionalService: ProfesionalService) {}

    listar = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const result = await this.profesionalService.obtenerTodos({
                page: Number(req.query.page) || 1,
                limit: Number(req.query.limit) || 10,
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
}

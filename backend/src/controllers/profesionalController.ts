import { NextFunction, Request, Response } from "express";
import { ProfesionalService } from "../services/profesionalService";
import { successResponse } from "../utils/http-response";

export class ProfesionalController {
    constructor(private readonly profesionalService: ProfesionalService) {}

    getProfesionals = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const result = await this.profesionalService.getProfesionals(
                req.query as Record<string, unknown>,
            );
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

    getProfesionalById = async (
        req: Request,
        res: Response,
        next: NextFunction,
    ): Promise<void> => {
        try {
            const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            const profesional = await this.profesionalService.getProfesionalById(Number(id));
            res.status(200).json(successResponse(profesional.toJSON()));
        } catch (error) {
            next(error);
        }
    };
}

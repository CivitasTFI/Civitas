import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/app.error";

export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    const resultado = schema.safeParse(req.body);

    if (!resultado.success) {
      return next(new AppError(
        400,
        "VALIDATION_ERROR",
        "Los datos enviados no son válidos",
        resultado.error.issues.map(({ path, message }) => ({ path, message })),
      ));
    }

    req.body = resultado.data;
    next();
  };
}

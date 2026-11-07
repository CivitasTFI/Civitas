import { NextFunction, Request, Response } from "express";
import { errorResponse } from "../utils/http-response";
import { AppError } from "../utils/app.error";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json(
      errorResponse(
        err.code,
        err.message,
        err.details
      )
    );
  }

  if (
    err instanceof SyntaxError &&
    "type" in err && err.type === "entity.parse.failed" &&
    "status" in err && err.status === 400
  ) {
    return res.status(400).json(
      errorResponse("INVALID_JSON", "El JSON enviado no es válido")
    );
  }

  if (
    err instanceof Error &&
    "type" in err && err.type === "entity.too.large" &&
    "status" in err && err.status === 413
  ) {
    return res.status(413).json(
      errorResponse("PAYLOAD_TOO_LARGE", "El cuerpo de la petición supera el tamaño permitido")
    );
  }

  console.error(err);

  return res.status(500).json(
    errorResponse(
      "INTERNAL_SERVER_ERROR",
      "Error interno del servidor"
    )
  );
}

import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { logger } from "../utils/logger";

export const errorMiddleware = async (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof ZodError) {
    logger.error(new Error(err.message));
    res.status(400).json({
      code: 400,
      status: false,
      message: "Validation error",
      error: err.issues,
    });
    return;
  }

  const code = Number(err.code) || 500;

  logger.error(new Error(err.message));
  res.status(code).json({
    code,
    status: false,
    message: err.message,
    error: err.data || null,
  });
};

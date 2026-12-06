import { Prisma } from "@prisma/client";
import { NextFunction, Request, Response } from "express";
import { MulterError } from "multer";
import { ZodError } from "zod";
import { logger } from "../utils/logger";

export const errorMiddleware = async (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      code: 400,
      status: false,
      message: "Validation failed",
      error: err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  if (err instanceof MulterError) {
    return res.status(400).json({
      code: 400,
      status: false,
      message: err.message,
      error: null,
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json({
        code: 409,
        status: false,
        message: "Duplicate record conflict",
        error: err.meta || null,
      });
    }
    if (err.code === "P2025") {
      return res.status(404).json({
        code: 404,
        status: false,
        message: "Record not found",
        error: null,
      });
    }
    if (err.code === "P2003") {
      return res.status(400).json({
        code: 400,
        status: false,
        message: "Invalid foreign key reference",
        error: err.meta || null,
      });
    }
  }

  const code = Number(err.code) || 500;

  logger.error(new Error(err.message));
  return res.status(code).json({
    code,
    status: false,
    message: err.message,
    error: err.data || null,
  });
};

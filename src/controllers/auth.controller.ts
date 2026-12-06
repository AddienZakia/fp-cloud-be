import { NextFunction, Request, Response } from "express";
import { loginService, registerService } from "../services/auth.service";
import { loginSchema, registerSchema } from "../validations/auth.schema";

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const payload = loginSchema.parse(req.body);
    const response = await loginService(payload);
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const registerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const payload = registerSchema.parse(req.body);
    const response = await registerService(payload);
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

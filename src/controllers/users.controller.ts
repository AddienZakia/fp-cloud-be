import { NextFunction, Request, Response } from "express";
import { getMeService } from "../services/users.service";

export const getMeController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const response = await getMeService(req.user!);
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

import { NextFunction, Request, Response } from "express";
import { getRegionByCodeService } from "../services/regions.service";
import { regionCodeParamSchema } from "../validations/regions.schema";

export const getRegionByCodeController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { code } = regionCodeParamSchema.parse(req.params);
    const response = await getRegionByCodeService(code);
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

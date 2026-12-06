import { NextFunction, Request, Response } from "express";
import { getOriginalLinkService } from "../services/links.service";
import { shortenLinkParamSchema } from "../validations/links.schema";

export const getOriginalLinkController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { shorten_link } = shortenLinkParamSchema.parse(req.params);
    const response = await getOriginalLinkService(shorten_link);
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

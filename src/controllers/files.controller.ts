import { NextFunction, Request, Response } from "express";
import {
  downloadFileService,
  uploadFileService,
} from "../services/files.service";
import { FileDownloadRequestDTO } from "../validations/files.schema";

export const uploadFileController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const response = await uploadFileService(req.file);
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const downloadFileController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const response = await downloadFileService(
      req.body as FileDownloadRequestDTO,
    );
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

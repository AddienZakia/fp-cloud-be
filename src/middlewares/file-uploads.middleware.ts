import { Request } from "express";
import multer, { FileFilterCallback } from "multer";
import { ApiError } from "../utils/error-handler";

export const uploadFileMiddleware = multer({
  storage: multer.memoryStorage(),
});

export const requiredFiles = (mimeType: string[], errorFiles: string) => {
  return (
    _req: Request,
    file: Express.Multer.File,
    callback: FileFilterCallback,
  ) => {
    if (mimeType.includes(file.mimetype)) callback(null, true);
    else callback(new ApiError(400, `Only ${errorFiles} format are allowed`));
  };
};

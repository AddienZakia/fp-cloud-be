import { Router } from "express";
import {
  downloadFileController,
  uploadFileController,
} from "../controllers/files.controller";
import { authorization } from "../middlewares/authorize.middleware";
import { uploadFileMiddleware } from "../middlewares/file-uploads.middleware";

const route = Router();

route.post(
  "/upload",
  authorization("user", "admin", "participant"),
  uploadFileMiddleware.single("file"),
  uploadFileController,
);

route.post(
  "/download",
  authorization("user", "admin", "participant"),
  downloadFileController,
);

export default route;

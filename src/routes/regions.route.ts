import { Router } from "express";
import { getRegionByCodeController } from "../controllers/regions.controller";
import { authorization } from "../middlewares/authorize.middleware";

const route = Router();

route.get(
  "/:code",
  authorization("user", "admin", "participant"),
  getRegionByCodeController,
);

export default route;

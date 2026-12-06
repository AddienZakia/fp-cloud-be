import { Router } from "express";
import { getMeController } from "../controllers/users.controller";
import { authorization } from "../middlewares/authorize.middleware";

const route = Router();

// Current authenticated user profile
route.get(
  "/me",
  authorization("user", "admin", "participant"),
  getMeController,
);

export default route;

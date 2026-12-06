import { Router } from "express";
import {
  bulkCreateParticipantsController,
  createParticipantController,
  getAllParticipantsController,
  getAnnouncementController,
  getMyParticipantsController,
  updateParticipantController,
} from "../controllers/participants.controller";
import { authenticate } from "../middlewares/authenticate.middleware";
import { authorization } from "../middlewares/authorize.middleware";

const route = Router();

// Public announcement lookup
route.get("/announcement", getAnnouncementController);

// Authenticated user / participant routes
route.get(
  "/me",
  authenticate,
  authorization("user", "admin", "participant"),
  getMyParticipantsController,
);
route.post(
  "/",
  authenticate,
  authorization("user", "admin", "participant"),
  createParticipantController,
);
route.post(
  "/bulk",
  authenticate,
  authorization("user", "admin", "participant"),
  bulkCreateParticipantsController,
);

// Admin routes
route.get(
  "/",
  authenticate,
  authorization("admin"),
  getAllParticipantsController,
);
route.put(
  "/:id",
  authenticate,
  authorization("admin"),
  updateParticipantController,
);

export default route;

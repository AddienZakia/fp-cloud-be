import { Router } from "express";
import { healthController } from "../controllers/health.controller";
import { authenticate } from "../middlewares/authenticate.middleware";
import authRouter from "./auth.route";
import filesRouter from "./files.route";
import linksRouter from "./links.route";
import participantsRouter from "./participants.route";
import paymentRouter from "./payment.route";
import regionsRouter from "./regions.route";
import usersRouter from "./users.route";

const router = Router();

// Health check endpoint
router.get("/health", healthController);

// Auth routes (public)
router.use("/auth", authRouter);

// User routes
router.use("/users", authenticate, usersRouter);

// Participant routes (mixed public & protected)
router.use("/participants", participantsRouter);

// Region routes
router.use("/regions", authenticate, regionsRouter);

// File upload & download routes
router.use("/files", authenticate, filesRouter);

// Payment routes (mixed protected & public webhook)
router.use("/payment", paymentRouter);

// Shortlink routes (public)
router.use("/links", linksRouter);

export default router;

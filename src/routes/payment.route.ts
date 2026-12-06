import { Router } from "express";
import {
  createPaymentController,
  createWave1PaymentController,
  paymentWebhookController,
} from "../controllers/payment.controller";
import { authenticate } from "../middlewares/authenticate.middleware";
import { authorization } from "../middlewares/authorize.middleware";

const route = Router();

route.post(
  "/",
  authenticate,
  authorization("user", "admin", "participant"),
  createPaymentController,
);

route.post(
  "/wave1",
  authenticate,
  authorization("user", "admin", "participant"),
  createWave1PaymentController,
);

// Public Midtrans webhook callback
route.post("/webhook", paymentWebhookController);

export default route;

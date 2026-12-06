import { NextFunction, Request, Response } from "express";
import {
  createPaymentService,
  createWave1PaymentService,
  paymentWebhookService,
} from "../services/payment.service";
import {
  createPaymentSchema,
  midtransCallbackSchema,
} from "../validations/payment.schema";

export const createPaymentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const payload = createPaymentSchema.parse(req.body);
    const response = await createPaymentService(req.user!, payload);
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const createWave1PaymentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const payload = createPaymentSchema.parse(req.body);
    const response = await createWave1PaymentService(req.user!, payload);
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const paymentWebhookController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const payload = midtransCallbackSchema.parse(req.body);
    const response = await paymentWebhookService(payload);
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

import { NextFunction, Request, Response } from "express";
import {
  createPaymentService,
  createWave1PaymentService,
  paymentWebhookService,
} from "../services/payment.service";
import {
  MidtransCallbackRequestDTO,
  OrderDetailBulkRequestDTO,
} from "../validations/payment.schema";

export const createPaymentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const response = await createPaymentService(
      req.user!,
      req.body as OrderDetailBulkRequestDTO,
    );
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
    const response = await createWave1PaymentService(
      req.user!,
      req.body as OrderDetailBulkRequestDTO,
    );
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
    const response = await paymentWebhookService(
      req.body as MidtransCallbackRequestDTO,
    );
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

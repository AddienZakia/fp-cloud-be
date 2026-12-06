import crypto from "crypto";
import { JWTPayload } from "../constants/jwt";
import {
  PaymentWebhookResponseDTO,
  SnapPaymentResponseDTO,
} from "../dto/response/payment/payment.response.dto";
import { DetailsRepo } from "../repositories/details.repositories";
import { OrderDetailsRepo } from "../repositories/order-details.repositories";
import { OrdersRepo } from "../repositories/orders.repositories";
import { PaymentHistoriesRepo } from "../repositories/payment-histories.repositories";
import { SubCompetitionType } from "../types/participant";
import { PaymentStatusType } from "../types/payment";
import { requireVerifiedCreator } from "../utils/auth-user";
import { ApiError } from "../utils/error-handler";
import prisma from "../utils/prisma";
import { successResponse } from "../utils/success-response";
import {
  MidtransCallbackRequestDTO,
  OrderDetailBulkRequestDTO,
} from "../validations/payment.schema";

const NORMAL_PRICES: Record<SubCompetitionType, number> = {
  SD: 75000,
  SMP: 80000,
  SMA: 85000,
  MISSION: 150000,
};

const WAVE1_PRICES: Record<SubCompetitionType, number> = {
  SD: 65000,
  SMP: 70000,
  SMA: 75000,
  MISSION: 135000,
};

const OMITS_BUNDLE_DISCOUNT = 25000;
const VA_ADMIN_FEE = 4400;

const MIDTRANS_STATUS_MAP: Record<string, PaymentStatusType> = {
  settlement: "SUCCESS",
  capture: "SUCCESS",
  pending: "PENDING",
  expire: "EXPIRED",
  cancel: "CANCELED",
};

const generateInvoiceNumber = (): string => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `INV-${yyyy}${mm}${dd}-${suffix}`;
};

const calculatePricing = (
  payload: OrderDetailBulkRequestDTO,
  isWave1: boolean,
) => {
  const priceMap = isWave1 ? WAVE1_PRICES : NORMAL_PRICES;
  const unitPrice = priceMap[payload.competition_sub_type];
  const count = payload.details.length;

  let baseTotal: number;
  let discountAmount = 0;

  if (count === 2 && payload.competition_sub_type === "MISSION") {
    baseTotal = unitPrice;
  } else if (count === 5 && payload.competition_type === "OMITS") {
    baseTotal = unitPrice * 5;
    discountAmount = OMITS_BUNDLE_DISCOUNT;
  } else {
    baseTotal = unitPrice * count;
  }

  const totalAfterDiscount = baseTotal - discountAmount;
  const discount = baseTotal > 0 ? discountAmount / baseTotal : 0;

  let tax = 0;
  let taxAmount = 0;

  if (payload.payment_method === "VA") {
    tax = 0;
    taxAmount = VA_ADMIN_FEE;
  } else {
    tax = isWave1 ? 0.007 : 0.02;
    taxAmount = isWave1
      ? Math.floor((totalAfterDiscount * 7) / 1000)
      : Math.floor((totalAfterDiscount * 2) / 100);
  }

  return {
    tax,
    discount,
    taxAmount,
    discountAmount,
    totalAmount: totalAfterDiscount + taxAmount,
  };
};

const createDummyPayment = async (
  user: JWTPayload,
  payload: OrderDetailBulkRequestDTO,
  isWave1: boolean,
): Promise<SnapPaymentResponseDTO> => {
  const creator = await requireVerifiedCreator(user);

  if (
    payload.competition_type === "MISSION" &&
    payload.competition_sub_type !== "MISSION"
  ) {
    throw new ApiError(
      400,
      "MISSION competition must use competition_sub_type MISSION",
    );
  }
  if (
    payload.competition_type === "OMITS" &&
    payload.competition_sub_type === "MISSION"
  ) {
    throw new ApiError(
      400,
      "OMITS competition must use competition_sub_type SD, SMP, or SMA",
    );
  }

  const participantIds = payload.details.map((d) => d.participant_id);
  if (new Set(participantIds).size !== participantIds.length) {
    throw new ApiError(400, "Duplicate participant_id in payment details");
  }

  const existingParticipants = await prisma.participant.findMany({
    where: { id: { in: participantIds }, deletedAt: null },
    select: { id: true },
  });
  if (existingParticipants.length !== participantIds.length) {
    throw new ApiError(404, "One or more participants not found");
  }

  const pricing = calculatePricing(payload, isWave1);
  const invoiceNumber = generateInvoiceNumber();
  const token = `dummy-snap-${crypto.randomUUID()}`;
  const redirectUrl = `https://app.sandbox.midtrans.com/snap/v2/vtweb/${token}`;

  await prisma.$transaction(async (tx) => {
    await OrdersRepo.create(
      {
        data: {
          invoiceNumber,
          creatorId: creator.id,
          redirectUrl,
        },
      },
      tx,
    );

    await OrderDetailsRepo.createMany(
      {
        data: payload.details.map((detail) => ({
          orderId: invoiceNumber,
          participantId: detail.participant_id,
          participantName: detail.participant_name,
          participantStudentId: detail.participant_student_id,
          competitionType: payload.competition_type,
          competitionSubType: payload.competition_sub_type,
        })),
      },
      tx,
    );

    await PaymentHistoriesRepo.create(
      {
        data: {
          orderId: invoiceNumber,
          paymentMethod: payload.payment_method,
          tax: pricing.tax,
          discount: pricing.discount,
          taxAmount: pricing.taxAmount,
          totalAmount: pricing.totalAmount,
          discountAmount: pricing.discountAmount,
          status: "PENDING",
        },
      },
      tx,
    );
  });

  return successResponse(201, "Payment created successfully", {
    invoice_number: invoiceNumber,
    token,
    redirect_url: redirectUrl,
  });
};

export const createPaymentService = async (
  user: JWTPayload,
  payload: OrderDetailBulkRequestDTO,
): Promise<SnapPaymentResponseDTO> => {
  return createDummyPayment(user, payload, false);
};

export const createWave1PaymentService = async (
  user: JWTPayload,
  payload: OrderDetailBulkRequestDTO,
): Promise<SnapPaymentResponseDTO> => {
  return createDummyPayment(user, payload, true);
};

export const paymentWebhookService = async (
  payload: MidtransCallbackRequestDTO,
): Promise<PaymentWebhookResponseDTO> => {
  const mappedStatus =
    MIDTRANS_STATUS_MAP[payload.transaction_status.toLowerCase()];
  if (!mappedStatus) {
    throw new ApiError(
      400,
      `Unsupported transaction status: ${payload.transaction_status}`,
    );
  }

  const payedAmount = Math.round(Number(payload.gross_amount));
  if (Number.isNaN(payedAmount) || payedAmount < 0) {
    throw new ApiError(400, "Invalid gross_amount");
  }

  const [order, paymentHistory] = await Promise.all([
    OrdersRepo.findByInvoiceNumber(payload.order_id),
    PaymentHistoriesRepo.findByOrderId(payload.order_id),
  ]);

  if (!order || !paymentHistory) {
    throw new ApiError(404, "Order not found");
  }

  await prisma.$transaction(async (tx) => {
    await PaymentHistoriesRepo.update(
      {
        where: { id: paymentHistory.id },
        data: {
          status: mappedStatus,
          ...(mappedStatus === "SUCCESS"
            ? { payedAmount, payedAt: new Date() }
            : {}),
        },
      },
      tx,
    );

    if (mappedStatus === "SUCCESS") {
      const orderDetails = await OrderDetailsRepo.findByOrderId(
        payload.order_id,
        tx,
      );

      const participantIds = orderDetails.map((d) => d.participantId);
      if (participantIds.length > 0) {
        await DetailsRepo.updateManyStatusByParticipantIds(
          participantIds,
          "PENDING",
          tx,
        );
      }
    }
  });

  return successResponse(200, "Payment webhook processed successfully", null);
};

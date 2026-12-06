import { JWTPayload } from "../constants/jwt";
import {
  PaymentWebhookResponseDTO,
  SnapPaymentResponseDTO,
} from "../dto/response/payment/payment.response.dto";
import { ApiError } from "../utils/error-handler";
import {
  MidtransCallbackRequestDTO,
  OrderDetailBulkRequestDTO,
} from "../validations/payment.schema";

export const createPaymentService = async (
  _user: JWTPayload,
  _payload: OrderDetailBulkRequestDTO,
): Promise<SnapPaymentResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

export const createWave1PaymentService = async (
  _user: JWTPayload,
  _payload: OrderDetailBulkRequestDTO,
): Promise<SnapPaymentResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

export const paymentWebhookService = async (
  _payload: MidtransCallbackRequestDTO,
): Promise<PaymentWebhookResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

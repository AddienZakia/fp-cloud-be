import { SnapPaymentDataType } from "../../../types/payment";
import { ApiResponseDTO } from "../api-response.dto";

export type SnapPaymentResponseDTO = ApiResponseDTO<SnapPaymentDataType>;
export type PaymentWebhookResponseDTO = ApiResponseDTO<null>;

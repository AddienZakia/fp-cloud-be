export type PaymentMethodType = "VA" | "QRIS";
export type PaymentStatusType = "PENDING" | "CANCELED" | "EXPIRED" | "SUCCESS";

export type SnapPaymentDataType = {
  invoice_number: string;
  token: string;
  redirect_url: string;
};

import { z } from "zod";

export const createPaymentSchema = z.object({
  payment_method: z.enum(["VA", "QRIS"]),
  competition_type: z.enum(["OMITS", "MISSION"]),
  competition_sub_type: z.enum(["SD", "SMP", "SMA", "MISSION"]),
  details: z
    .array(
      z.object({
        participant_id: z.number().int().positive(),
        participant_name: z.string().min(1).max(100),
        participant_student_id: z.string().min(1).max(50),
      }),
    )
    .min(1),
});

export const midtransCallbackSchema = z.object({
  transaction_status: z.string().min(1),
  order_id: z.string().min(1),
  gross_amount: z.string().min(1),
  payment_type: z.string().min(1),
});

export type OrderDetailBulkRequestDTO = z.infer<typeof createPaymentSchema>;
export type MidtransCallbackRequestDTO = z.infer<typeof midtransCallbackSchema>;

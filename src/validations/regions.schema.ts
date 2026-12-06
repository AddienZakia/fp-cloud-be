import { z } from "zod";

export const regionCodeParamSchema = z.object({
  code: z.coerce.number().int().positive("Invalid postal code"),
});

export type RegionCodeParamDTO = z.infer<typeof regionCodeParamSchema>;

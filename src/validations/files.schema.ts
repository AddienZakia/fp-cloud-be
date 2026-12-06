import { z } from "zod";

export const fileDownloadSchema = z.object({
  key: z.string().min(26).max(40),
});

export type FileDownloadRequestDTO = z.infer<typeof fileDownloadSchema>;

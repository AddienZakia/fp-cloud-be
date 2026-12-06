import { z } from "zod";

export const fileDownloadSchema = z.object({
  key: z.string().min(1),
});

export type FileDownloadRequestDTO = z.infer<typeof fileDownloadSchema>;

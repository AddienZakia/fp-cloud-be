import { z } from "zod";

export const shortenLinkParamSchema = z.object({
  shorten_link: z.string().min(1, "Invalid shorten link parameter"),
});

export type ShortenLinkParamDTO = z.infer<typeof shortenLinkParamSchema>;

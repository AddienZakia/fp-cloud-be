import { z } from "zod";

const competitionEnum = z.enum(["OMITS", "MISSION"]);
const subCompetitionEnum = z.enum(["SD", "SMP", "SMA", "MISSION"]);
const participantStatusEnum = z.enum([
  "PAYMENT",
  "PENDING",
  "VERIFIED",
  "REJECTED",
  "NEED_REVISION",
  "SEMI_FINAL",
  "FINAL",
  "REGISTERED",
]);

export const participantQuerySchema = z.object({
  order_by: z.string().min(2).max(20).optional().default("createdAt"),
  sort_by: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(1000).optional().default(10),
  search: z.string().min(1).optional(),
  participant_number: z.string().optional(),
  status: participantStatusEnum.optional(),
  type: competitionEnum.optional(),
  sub_type: subCompetitionEnum.optional(),
  is_omits_class: z
    .preprocess(
      (val) => (val === "true" ? true : val === "false" ? false : val),
      z.boolean(),
    )
    .optional(),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
});

export const announcementQuerySchema = z.object({
  participant_number: z.string().min(1),
  postal: z.coerce.number().int().positive(),
});

export const participantCreateSchema = z.object({
  name: z.string().min(1).max(100),
  user_id: z.number().int().nullable().optional(),
  email: z.string().email().max(100),
  postal: z.number().int().positive(),
  is_omits_class: z.boolean().optional().default(false),
  my_its_pass: z.string().max(255).optional().default(""),
  phone: z.string().min(1).max(20),
  instance_name: z.string().min(1).max(100),
  instance_address: z.string().min(1).max(1024),
  participant_detail: z.object({
    guardian_phone: z.string().max(20).optional().default(""),
    student_id: z.string().min(1).max(50),
    student_id_url: z.string().optional().default(""),
    status: participantStatusEnum,
    type: competitionEnum,
    sub_type: subCompetitionEnum,
  }),
});

export const participantBulkCreateSchema = z.object({
  postal: z.number().int().positive(),
  instance_name: z.string().min(1).max(100),
  instance_address: z.string().min(1).max(1024),
  status: participantStatusEnum,
  type: competitionEnum,
  sub_type: subCompetitionEnum,
  participants: z
    .array(
      z.object({
        name: z.string().min(1).max(100),
        user_id: z.number().int().nullable().optional(),
        email: z.string().email().max(100),
        phone: z.string().min(1).max(20),
        is_omits_class: z.boolean().optional().default(false),
        my_its_pass: z.string().max(255).optional().default(""),
        participant_detail: z.object({
          student_id: z.string().min(1).max(50),
          student_id_url: z.string().optional().default(""),
          guardian_phone: z.string().max(20).optional().default(""),
        }),
      }),
    )
    .min(1),
});

export const participantUpdateSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z.string().min(1).max(100),
  user_id: z.number().int().nullable().optional(),
  email: z.string().email().max(100),
  postal: z.number().int().positive(),
  is_omits_class: z.boolean().optional(),
  my_its_pass: z.string().max(255).optional(),
  phone: z.string().min(1).max(20),
  instance_name: z.string().min(1).max(100),
  instance_address: z.string().min(1).max(1024),
  participant_detail: z.object({
    id: z.number().int().positive().optional(),
    participant_id: z.number().int().positive().optional(),
    guardian_phone: z.string().max(20).optional().default(""),
    student_id: z.string().min(1).max(50),
    student_id_url: z.string().optional().default(""),
    status: participantStatusEnum,
    type: competitionEnum,
    sub_type: subCompetitionEnum,
  }),
});

export type ParticipantQueryDTO = z.infer<typeof participantQuerySchema>;
export type AnnouncementQueryDTO = z.infer<typeof announcementQuerySchema>;
export type ParticipantCreateRequestDTO = z.infer<
  typeof participantCreateSchema
>;
export type ParticipantBulkCreateRequestDTO = z.infer<
  typeof participantBulkCreateSchema
>;
export type ParticipantUpdateRequestDTO = z.infer<
  typeof participantUpdateSchema
>;

import { RegionType } from "./region";

export type CompetitionType = "OMITS" | "MISSION";
export type SubCompetitionType = "SD" | "SMP" | "SMA" | "MISSION";

export type ParticipantStatusType =
  | "PAYMENT"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED"
  | "NEED_REVISION"
  | "SEMI_FINAL"
  | "FINAL"
  | "REGISTERED";

export type ParticipantDetailType = {
  id: number;
  participant_id: number;
  guardian_phone: string;
  student_id: string;
  student_id_url: string;
  status: ParticipantStatusType | string;
  type: CompetitionType;
  sub_type: SubCompetitionType;
};

export type ParticipantResponseType = {
  id: number;
  name: string;
  user_id: number | null;
  creator_id: number;
  participant_number: string;
  email: string;
  is_omits_class: boolean;
  my_its_pass: string;
  postal: number;
  phone: string;
  instance_name: string;
  instance_address: string;
  participant_detail: ParticipantDetailType;
  postal_detail: RegionType;
  payment_url: string;
  payment_date: Date | string | null;
  whatsapp_group_link: string;
};

export type BulkParticipantCreatedDataType = {
  message: string;
  created_participants: ParticipantResponseType[];
};

export type AnnouncementDataType = {
  participant_number: string;
  name: string;
  instance_name: string;
  region: string;
  type: CompetitionType;
  sub_type: SubCompetitionType;
  status: ParticipantStatusType | string;
  result: "Lolos" | "Tidak Lolos";
  group_semi_final: string;
  sk_link: string;
  score_link: string;
};

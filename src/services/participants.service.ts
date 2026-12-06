import { Detail, Participant, Postal, Prisma } from "@prisma/client";
import { config } from "../config/config";
import { JWTPayload } from "../constants/jwt";
import {
  AnnouncementResponseDTO,
  GetAllParticipantsResponseDTO,
  GetMyParticipantsResponseDTO,
  ParticipantBulkResponseDTO,
  ParticipantSingleResponseDTO,
} from "../dto/response/participants/participant.response.dto";
import { DetailsRepo } from "../repositories/details.repositories";
import { ParticipantCounterRepo } from "../repositories/participant-counter.repositories";
import { ParticipantsRepo } from "../repositories/participants.repositories";
import { PostalsRepo } from "../repositories/postals.repositories";
import { TeamsRepo } from "../repositories/teams.repositories";
import { UsersRepo } from "../repositories/users.repositories";
import {
  CompetitionType,
  ParticipantResponseType,
  SubCompetitionType,
} from "../types/participant";
import { requireVerifiedCreator } from "../utils/auth-user";
import { ApiError } from "../utils/error-handler";
import prisma from "../utils/prisma";
import { successResponse } from "../utils/success-response";
import {
  AnnouncementQueryDTO,
  ParticipantBulkCreateRequestDTO,
  ParticipantCreateRequestDTO,
  ParticipantQueryDTO,
  ParticipantUpdateRequestDTO,
} from "../validations/participants.schema";

const COMPETITION_CODE_MAP: Record<SubCompetitionType, string> = {
  SD: "01",
  SMP: "02",
  SMA: "03",
  MISSION: "04",
};

const validateCompetitionPair = (
  type: CompetitionType,
  subType: SubCompetitionType,
) => {
  if (type === "MISSION" && subType !== "MISSION") {
    throw new ApiError(400, "MISSION competition must use sub_type MISSION");
  }
  if (type === "OMITS" && subType === "MISSION") {
    throw new ApiError(
      400,
      "OMITS competition must use sub_type SD, SMP, or SMA",
    );
  }
};

const resolveRegionCounterInfo = (
  postalRegion: string,
  type: CompetitionType,
): { regionName: string; regionCode: string } => {
  if (type === "MISSION") {
    return { regionName: "MISSION", regionCode: "00" };
  }

  const normalized = postalRegion.trim().toUpperCase();
  const offlineMatch = normalized.match(/^OFFLINE\s+(\d+)$/);
  if (offlineMatch) {
    const num = Number(offlineMatch[1]);
    if (num >= 1 && num <= 12) {
      return {
        regionName: normalized,
        regionCode: String(num).padStart(2, "0"),
      };
    }
  }

  const onlineMatch = normalized.match(/^ONLINE\s+(\d+)$/);
  if (onlineMatch) {
    const num = Number(onlineMatch[1]);
    if (num >= 1 && num <= 6) {
      return {
        regionName: normalized,
        regionCode: String(12 + num).padStart(2, "0"),
      };
    }
  }

  throw new ApiError(400, `Unsupported region format: ${postalRegion}`);
};

const formatParticipantNumber = (
  regionCode: string,
  competitionCode: string,
  lastNumber: number,
): string => {
  return `18${regionCode}${competitionCode}${String(lastNumber).padStart(3, "0")}`;
};

const resolveOptionalUserId = async (
  rawUserId: number | null | undefined,
): Promise<number | null> => {
  if (!rawUserId || rawUserId <= 0) {
    return null;
  }
  const existingUser = await UsersRepo.findById(rawUserId);
  if (!existingUser) {
    throw new ApiError(404, `User with id ${rawUserId} not found`);
  }
  return existingUser.id;
};

const mapParticipantResponse = (
  participant: Participant,
  detail: Detail,
  postal: Postal,
): ParticipantResponseType => ({
  id: participant.id,
  name: participant.name,
  user_id: participant.userId,
  creator_id: participant.creatorId,
  participant_number: participant.participantNumber,
  email: participant.email,
  is_omits_class: participant.isOmitsClass,
  my_its_pass: participant.myItsPass ?? "",
  postal: participant.postal,
  phone: participant.phone,
  instance_name: participant.instanceName,
  instance_address: participant.instanceAddress,
  participant_detail: {
    id: detail.id,
    participant_id: detail.participantId,
    guardian_phone: detail.guardianPhone ?? "",
    student_id: detail.studentId,
    student_id_url: detail.studentIdUrl,
    status: detail.status,
    type: detail.type,
    sub_type: detail.subType,
  },
  postal_detail: {
    code: postal.code,
    district: postal.district,
    regency: postal.regency,
    province: postal.province,
    region: postal.region,
  },
  payment_url: "",
  payment_date: null,
  whatsapp_group_link: "",
});

const createParticipantRecord = async (
  tx: Prisma.TransactionClient,
  input: {
    name: string;
    userId: number | null;
    creatorId: number;
    participantNumber: string;
    email: string;
    postal: number;
    isOmitsClass: boolean;
    myItsPass: string;
    phone: string;
    instanceName: string;
    instanceAddress: string;
    guardianPhone: string;
    studentId: string;
    studentIdUrl: string;
    status: string;
    type: CompetitionType;
    subType: SubCompetitionType;
  },
): Promise<{ participant: Participant; detail: Detail }> => {
  const participant = await ParticipantsRepo.create(
    {
      data: {
        name: input.name,
        userId: input.userId,
        creatorId: input.creatorId,
        participantNumber: input.participantNumber,
        email: input.email,
        postal: input.postal,
        isOmitsClass: input.isOmitsClass,
        myItsPass: input.myItsPass || null,
        phone: input.phone,
        instanceName: input.instanceName,
        instanceAddress: input.instanceAddress,
      },
    },
    tx,
  );

  const detail = await DetailsRepo.create(
    {
      data: {
        participantId: participant.id,
        guardianPhone: input.guardianPhone || null,
        studentId: input.studentId,
        studentIdUrl: input.studentIdUrl,
        status: input.status,
        type: input.type,
        subType: input.subType,
      },
    },
    tx,
  );

  return { participant, detail };
};

export const getMyParticipantsService = async (
  _user: JWTPayload,
): Promise<GetMyParticipantsResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

export const getAllParticipantsService = async (
  _query: ParticipantQueryDTO,
): Promise<GetAllParticipantsResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

export const updateParticipantService = async (
  _id: number,
  _payload: ParticipantUpdateRequestDTO,
): Promise<ParticipantSingleResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

export const getAnnouncementService = async (
  query: AnnouncementQueryDTO,
): Promise<AnnouncementResponseDTO> => {
  const participant = await ParticipantsRepo.findByParticipantNumberAndPostal(
    query.participant_number,
    query.postal,
  );

  if (!participant || !participant.detail) {
    throw new ApiError(404, "Participant not found");
  }

  const isSemiFinal = participant.detail.status === "SEMI_FINAL";
  const subType = participant.detail.subType;

  return successResponse(200, "Announcement fetched successfully", {
    participant_number: participant.participantNumber,
    name: participant.name,
    region: participant.postalDetail.region,
    status: participant.detail.status,
    result: isSemiFinal ? "Lolos" : "Tidak Lolos",
    group_semi_final: isSemiFinal ? config.ANNOUNCEMENT.GROUP_SEMI_FINAL : "",
    sk_link: isSemiFinal ? (config.ANNOUNCEMENT.SK_LINKS[subType] ?? "") : "",
    score_link: config.ANNOUNCEMENT.SCORE_LINKS[subType] ?? "",
  });
};

export const createParticipantService = async (
  user: JWTPayload,
  payload: ParticipantCreateRequestDTO,
): Promise<ParticipantSingleResponseDTO> => {
  const creator = await requireVerifiedCreator(user);
  const { type, sub_type: subType } = payload.participant_detail;
  validateCompetitionPair(type, subType);

  const postal = await PostalsRepo.findByCode(payload.postal);
  if (!postal) {
    throw new ApiError(404, "Postal code not found");
  }

  const existingParticipant = await ParticipantsRepo.findOne({
    where: { email: payload.email, deletedAt: null },
  });
  if (existingParticipant) {
    throw new ApiError(409, "Participant email already registered");
  }

  const resolvedUserId = await resolveOptionalUserId(payload.user_id);
  const { regionName, regionCode } = resolveRegionCounterInfo(
    postal.region,
    type,
  );
  const competitionCode = COMPETITION_CODE_MAP[subType];

  const { participant, detail } = await prisma.$transaction(async (tx) => {
    const counter = await ParticipantCounterRepo.incrementLastNumber(
      regionCode,
      competitionCode,
      tx,
      { region: regionName, competitionName: subType },
    );

    const participantNumber = formatParticipantNumber(
      regionCode,
      competitionCode,
      counter.lastNumber,
    );

    return createParticipantRecord(tx, {
      name: payload.name,
      userId: resolvedUserId,
      creatorId: creator.id,
      participantNumber,
      email: payload.email,
      postal: payload.postal,
      isOmitsClass: payload.is_omits_class,
      myItsPass: payload.my_its_pass,
      phone: payload.phone,
      instanceName: payload.instance_name,
      instanceAddress: payload.instance_address,
      guardianPhone: payload.participant_detail.guardian_phone,
      studentId: payload.participant_detail.student_id,
      studentIdUrl: payload.participant_detail.student_id_url,
      status: payload.participant_detail.status,
      type,
      subType,
    });
  });

  return successResponse(
    201,
    "Participant created successfully",
    mapParticipantResponse(participant, detail, postal),
  );
};

export const bulkCreateParticipantsService = async (
  user: JWTPayload,
  payload: ParticipantBulkCreateRequestDTO,
): Promise<ParticipantBulkResponseDTO> => {
  const creator = await requireVerifiedCreator(user);
  validateCompetitionPair(payload.type, payload.sub_type);

  if (payload.type === "OMITS" && payload.participants.length !== 5) {
    throw new ApiError(
      400,
      "OMITS bulk registration requires exactly 5 participants",
    );
  }
  if (payload.type === "MISSION" && payload.participants.length !== 2) {
    throw new ApiError(
      400,
      "MISSION registration requires exactly 2 participants",
    );
  }

  const emails = payload.participants.map((p) => p.email);
  if (new Set(emails).size !== emails.length) {
    throw new ApiError(400, "Duplicate emails in participants payload");
  }

  const existingEmail = await ParticipantsRepo.findOne({
    where: { email: { in: emails }, deletedAt: null },
  });
  if (existingEmail) {
    throw new ApiError(
      409,
      `Participant email already registered: ${existingEmail.email}`,
    );
  }

  const postal = await PostalsRepo.findByCode(payload.postal);
  if (!postal) {
    throw new ApiError(404, "Postal code not found");
  }

  const resolvedUserIds = await Promise.all(
    payload.participants.map((p) => resolveOptionalUserId(p.user_id)),
  );

  const { regionName, regionCode } = resolveRegionCounterInfo(
    postal.region,
    payload.type,
  );
  const competitionCode = COMPETITION_CODE_MAP[payload.sub_type];

  const createdRecords = await prisma.$transaction(async (tx) => {
    const results: { participant: Participant; detail: Detail }[] = [];

    const nextParticipantNumber = async (): Promise<string> => {
      const counter = await ParticipantCounterRepo.incrementLastNumber(
        regionCode,
        competitionCode,
        tx,
        { region: regionName, competitionName: payload.sub_type },
      );
      return formatParticipantNumber(
        regionCode,
        competitionCode,
        counter.lastNumber,
      );
    };

    const sharedParticipantNumber =
      payload.type === "MISSION" ? await nextParticipantNumber() : null;

    for (let i = 0; i < payload.participants.length; i++) {
      const item = payload.participants[i];
      const participantNumber =
        sharedParticipantNumber ?? (await nextParticipantNumber());

      const created = await createParticipantRecord(tx, {
        name: item.name,
        userId: resolvedUserIds[i],
        creatorId: creator.id,
        participantNumber,
        email: item.email,
        postal: payload.postal,
        isOmitsClass: item.is_omits_class,
        myItsPass: item.my_its_pass,
        phone: item.phone,
        instanceName: payload.instance_name,
        instanceAddress: payload.instance_address,
        guardianPhone: item.participant_detail.guardian_phone,
        studentId: item.participant_detail.student_id,
        studentIdUrl: item.participant_detail.student_id_url,
        status: payload.status,
        type: payload.type,
        subType: payload.sub_type,
      });
      results.push(created);
    }

    if (payload.type === "MISSION") {
      await TeamsRepo.create(
        {
          data: {
            leaderId: results[0].participant.id,
            memberId: results[1].participant.id,
          },
        },
        tx,
      );
    }

    return results;
  });

  const createdParticipants = createdRecords.map(({ participant, detail }) =>
    mapParticipantResponse(participant, detail, postal),
  );

  return successResponse(201, "Bulk create successfully", {
    message: `${createdParticipants.length} participants created successfully`,
    created_participants: createdParticipants,
  });
};

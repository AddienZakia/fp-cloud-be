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

const ALLOWED_ORDER_FIELDS: Record<
  string,
  keyof Prisma.ParticipantOrderByWithRelationInput
> = {
  id: "id",
  name: "name",
  email: "email",
  participant_number: "participantNumber",
  participantNumber: "participantNumber",
  created_at: "createdAt",
  createdAt: "createdAt",
  updated_at: "updatedAt",
  updatedAt: "updatedAt",
};

type ParticipantWithRelations = Prisma.ParticipantGetPayload<{
  include: {
    detail: true;
    postalDetail: true;
    orderDetails: {
      include: {
        order: {
          include: {
            paymentHistories: true;
          };
        };
      };
    };
  };
}>;

const mapParticipantWithPayment = (
  record: ParticipantWithRelations,
): ParticipantResponseType | null => {
  if (!record.detail) {
    return null;
  }

  const latestOrderDetail = record.orderDetails[0];
  const latestOrder = latestOrderDetail?.order;
  const latestPayment = latestOrder?.paymentHistories[0];
  const isSemiFinal = record.detail.status === "SEMI_FINAL";

  return {
    ...mapParticipantResponse(record, record.detail, record.postalDetail),
    payment_url:
      latestPayment?.status === "PENDING"
        ? (latestOrder?.redirectUrl ?? "")
        : "",
    payment_date: latestPayment?.payedAt ?? null,
    whatsapp_group_link: isSemiFinal
      ? config.ANNOUNCEMENT.GROUP_SEMI_FINAL
      : "",
  };
};

export const getMyParticipantsService = async (
  user: JWTPayload,
): Promise<GetMyParticipantsResponseDTO> => {
  const userId = Number(user.user_id);
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new ApiError(401, "Invalid user token");
  }

  const records = await prisma.participant.findMany({
    where: {
      deletedAt: null,
      OR: [{ creatorId: userId }, { userId }],
    },
    include: {
      detail: true,
      postalDetail: true,
      orderDetails: {
        where: { deletedAt: null },
        orderBy: { id: "desc" },
        take: 1,
        include: {
          order: {
            include: {
              paymentHistories: {
                where: { deletedAt: null },
                orderBy: { id: "desc" },
                take: 1,
              },
            },
          },
        },
      },
    },
    orderBy: { id: "desc" },
  });

  const participants = records
    .map(mapParticipantWithPayment)
    .filter((item): item is ParticipantResponseType => item !== null);

  return successResponse(
    200,
    "Participants fetched successfully",
    participants,
  );
};

export const getAllParticipantsService = async (
  query: ParticipantQueryDTO,
): Promise<GetAllParticipantsResponseDTO> => {
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const sortBy = query.sort_by ?? "desc";
  const orderField = ALLOWED_ORDER_FIELDS[query.order_by ?? "createdAt"];
  if (!orderField) {
    throw new ApiError(400, `Unsupported order_by field: ${query.order_by}`);
  }

  const detailFilter: Prisma.DetailWhereInput = {
    deletedAt: null,
    ...(query.status ? { status: query.status } : {}),
    ...(query.type ? { type: query.type } : {}),
    ...(query.sub_type ? { subType: query.sub_type } : {}),
  };

  const createdAtFilter: Prisma.DateTimeFilter = {};
  if (query.start_date) {
    const start = new Date(query.start_date);
    if (Number.isNaN(start.getTime())) {
      throw new ApiError(400, "Invalid start_date");
    }
    createdAtFilter.gte = start;
  }
  if (query.end_date) {
    const end = new Date(query.end_date);
    if (Number.isNaN(end.getTime())) {
      throw new ApiError(400, "Invalid end_date");
    }
    createdAtFilter.lte = end;
  }

  const where: Prisma.ParticipantWhereInput = {
    deletedAt: null,
    detail: { is: detailFilter },
    ...(query.participant_number
      ? { participantNumber: query.participant_number }
      : {}),
    ...(query.is_omits_class !== undefined
      ? { isOmitsClass: query.is_omits_class }
      : {}),
    ...(Object.keys(createdAtFilter).length > 0
      ? { createdAt: createdAtFilter }
      : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" } },
            {
              participantNumber: {
                contains: query.search,
                mode: "insensitive",
              },
            },
            { email: { contains: query.search, mode: "insensitive" } },
            { instanceName: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const { items, total_data } = await ParticipantsRepo.paginate(
    {
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { [orderField]: sortBy },
      include: {
        detail: true,
        postalDetail: true,
        orderDetails: {
          where: { deletedAt: null },
          orderBy: { id: "desc" },
          take: 1,
          include: {
            order: {
              include: {
                paymentHistories: {
                  where: { deletedAt: null },
                  orderBy: { id: "desc" },
                  take: 1,
                },
              },
            },
          },
        },
      },
    },
    { where },
  );

  const participants = (items as unknown as ParticipantWithRelations[])
    .map(mapParticipantWithPayment)
    .filter((item): item is ParticipantResponseType => item !== null);

  const totalPages = Math.max(1, Math.ceil(total_data / limit));

  return successResponse(200, "Participants fetched successfully", {
    items: { participants },
    pagination: {
      current_page: page,
      per_page: limit,
      total_pages: totalPages,
      total_items: total_data,
      next_page: page < totalPages ? page + 1 : 0,
      prev_page: page > 1 ? page - 1 : 0,
    },
  });
};

export const updateParticipantService = async (
  id: number,
  payload: ParticipantUpdateRequestDTO,
): Promise<ParticipantSingleResponseDTO> => {
  const existing = await ParticipantsRepo.findOne({
    where: { id, deletedAt: null },
    include: { detail: true, postalDetail: true },
  });

  if (!existing || !existing.detail) {
    throw new ApiError(404, "Participant not found");
  }

  const { type, sub_type: subType } = payload.participant_detail;
  validateCompetitionPair(type, subType);

  const postal = await PostalsRepo.findByCode(payload.postal);
  if (!postal) {
    throw new ApiError(404, "Postal code not found");
  }

  const emailOwner = await ParticipantsRepo.findOne({
    where: { email: payload.email, id: { not: id }, deletedAt: null },
  });
  if (emailOwner) {
    throw new ApiError(409, "Participant email already registered");
  }

  const resolvedUserId =
    payload.user_id !== undefined
      ? await resolveOptionalUserId(payload.user_id)
      : existing.userId;

  const { participant, detail } = await prisma.$transaction(async (tx) => {
    const updatedParticipant = await ParticipantsRepo.update(
      {
        where: { id },
        data: {
          name: payload.name,
          userId: resolvedUserId,
          email: payload.email,
          postal: payload.postal,
          ...(payload.is_omits_class !== undefined
            ? { isOmitsClass: payload.is_omits_class }
            : {}),
          ...(payload.my_its_pass !== undefined
            ? { myItsPass: payload.my_its_pass || null }
            : {}),
          phone: payload.phone,
          instanceName: payload.instance_name,
          instanceAddress: payload.instance_address,
        },
      },
      tx,
    );

    const updatedDetail = await DetailsRepo.update(
      {
        where: { participantId: id },
        data: {
          guardianPhone: payload.participant_detail.guardian_phone || null,
          studentId: payload.participant_detail.student_id,
          studentIdUrl: payload.participant_detail.student_id_url,
          status: payload.participant_detail.status,
          type,
          subType,
        },
      },
      tx,
    );

    return { participant: updatedParticipant, detail: updatedDetail };
  });

  return successResponse(
    200,
    "Participant updated successfully",
    mapParticipantResponse(participant, detail, postal),
  );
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
    instance_name: participant.instanceName,
    region: participant.postalDetail.region,
    type: participant.detail.type,
    sub_type: subType,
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

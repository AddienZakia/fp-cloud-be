import { Prisma } from "@prisma/client";
import { JWTPayload } from "../constants/jwt";
import {
  AnnouncementResponseDTO,
  GetAllParticipantsResponseDTO,
  GetMyParticipantsResponseDTO,
  ParticipantBulkResponseDTO,
  ParticipantSingleResponseDTO,
} from "../dto/response/participants/participant.response.dto";
import {
  ParticipantsRepo,
  ParticipantWithRelations,
  participantWithRelationsInclude,
} from "../repositories/participants.repositories";
import { PostalsRepo } from "../repositories/postals.repositories";
import { ParticipantResponseType } from "../types/participant";
import { cache } from "../utils/cache";
import { ApiError } from "../utils/error-handler";
import { successResponse } from "../utils/success-response";
import {
  AnnouncementQueryDTO,
  ParticipantBulkCreateRequestDTO,
  ParticipantCreateRequestDTO,
  ParticipantQueryDTO,
  ParticipantUpdateRequestDTO,
} from "../validations/participants.schema";

const PARTICIPANTS_CACHE_PREFIX = "participants:list:";
const PARTICIPANTS_CACHE_TTL_MS = 5 * 60 * 1000;

const ORDER_BY_MAP: Record<
  string,
  keyof Prisma.ParticipantOrderByWithRelationInput
> = {
  id: "id",
  name: "name",
  email: "email",
  participant_number: "participantNumber",
  postal: "postal",
  phone: "phone",
  instance_name: "instanceName",
  instance_address: "instanceAddress",
  is_omits_class: "isOmitsClass",
  created_at: "createdAt",
  updated_at: "updatedAt",
};

const mapParticipantToResponse = (
  participant: ParticipantWithRelations,
): ParticipantResponseType => {
  const latestOrderDetail = participant.orderDetails?.[0];
  const latestPaymentHistory =
    latestOrderDetail?.order?.paymentHistories?.[0] ?? null;

  return {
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
      id: participant.detail?.id ?? 0,
      participant_id: participant.detail?.participantId ?? participant.id,
      guardian_phone: participant.detail?.guardianPhone ?? "",
      student_id: participant.detail?.studentId ?? "",
      student_id_url: participant.detail?.studentIdUrl ?? "",
      status: participant.detail?.status ?? "",
      type: participant.detail?.type ?? "OMITS",
      sub_type: participant.detail?.subType ?? "SD",
    },
    postal_detail: {
      code: participant.postalDetail.code,
      district: participant.postalDetail.district,
      regency: participant.postalDetail.regency,
      province: participant.postalDetail.province,
      region: participant.postalDetail.region,
    },
    payment_url: latestOrderDetail?.order?.redirectUrl ?? "",
    payment_date: latestPaymentHistory?.payedAt ?? null,
    whatsapp_group_link: "",
  };
};

const buildParticipantOrderBy = (
  orderBy: string,
  sortBy: "asc" | "desc",
): Prisma.ParticipantOrderByWithRelationInput => {
  if (orderBy === "status") {
    return { detail: { status: sortBy } };
  }
  if (orderBy === "type") {
    return { detail: { type: sortBy } };
  }
  if (orderBy === "sub_type") {
    return { detail: { subType: sortBy } };
  }

  const mappedField = ORDER_BY_MAP[orderBy] ?? "createdAt";
  return { [mappedField]: sortBy };
};

export const getMyParticipantsService = async (
  user: JWTPayload,
): Promise<GetMyParticipantsResponseDTO> => {
  const participantId = user.participant_id ? Number(user.participant_id) : 0;

  if (Number.isInteger(participantId) && participantId > 0) {
    const participant = await ParticipantsRepo.findById(participantId);
    if (!participant) {
      throw new ApiError(404, "Participant not found");
    }

    return successResponse(200, "Participants fetched successfully", [
      mapParticipantToResponse(participant),
    ]);
  }

  const userId = Number(user.user_id);
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new ApiError(401, "Invalid user token");
  }

  const participants = await ParticipantsRepo.findByCreatorId(userId);
  if (participants.length === 0) {
    throw new ApiError(404, "Participants not found");
  }

  return successResponse(
    200,
    "Participants fetched successfully",
    participants.map(mapParticipantToResponse),
  );
};

export const getAllParticipantsService = async (
  query: ParticipantQueryDTO,
): Promise<GetAllParticipantsResponseDTO> => {
  const cacheKey = `${PARTICIPANTS_CACHE_PREFIX}${JSON.stringify(query)}`;
  const cached = cache.get<GetAllParticipantsResponseDTO>(cacheKey);
  if (cached) {
    return cached;
  }

  const where: Prisma.ParticipantWhereInput = {
    deletedAt: null,
  };

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { email: { contains: query.search, mode: "insensitive" } },
      { instanceName: { contains: query.search, mode: "insensitive" } },
      { instanceAddress: { contains: query.search, mode: "insensitive" } },
      { participantNumber: { contains: query.search, mode: "insensitive" } },
    ];
  }

  if (query.participant_number) {
    where.participantNumber = {
      contains: query.participant_number,
      mode: "insensitive",
    };
  }

  if (typeof query.is_omits_class === "boolean") {
    where.isOmitsClass = query.is_omits_class;
  }

  if (query.start_date || query.end_date) {
    const createdAtFilter: Prisma.DateTimeFilter = {};

    if (query.start_date) {
      const startDate = new Date(query.start_date);
      if (Number.isNaN(startDate.getTime())) {
        throw new ApiError(400, "Invalid start_date");
      }
      createdAtFilter.gte = startDate;
    }

    if (query.end_date) {
      const endDate = new Date(query.end_date);
      if (Number.isNaN(endDate.getTime())) {
        throw new ApiError(400, "Invalid end_date");
      }
      createdAtFilter.lte = endDate;
    }

    where.createdAt = createdAtFilter;
  }

  if (query.status || query.type || query.sub_type) {
    const detailWhere: Prisma.DetailWhereInput = {
      deletedAt: null,
    };
    if (query.status) {
      detailWhere.status = query.status;
    }
    if (query.type) {
      detailWhere.type = query.type;
    }
    if (query.sub_type) {
      detailWhere.subType = query.sub_type;
    }
    where.detail = { is: detailWhere };
  }

  const skip = (query.page - 1) * query.limit;
  const orderBy = buildParticipantOrderBy(query.order_by, query.sort_by);

  const { items, total_data } = await ParticipantsRepo.paginate(
    {
      where,
      orderBy,
      skip,
      take: query.limit,
      include: participantWithRelationsInclude,
    },
    { where },
  );

  const totalPages = total_data === 0 ? 0 : Math.ceil(total_data / query.limit);
  const nextPage = query.page < totalPages ? query.page + 1 : 0;
  const prevPage = query.page > 1 ? query.page - 1 : 0;

  const response = successResponse(200, "Participants fetched successfully", {
    items: {
      participants: items.map(mapParticipantToResponse),
    },
    pagination: {
      current_page: query.page,
      per_page: query.limit,
      total_pages: totalPages,
      total_items: total_data,
      next_page: nextPage,
      prev_page: prevPage,
    },
  });

  cache.set(cacheKey, response, PARTICIPANTS_CACHE_TTL_MS);

  return response;
};

export const updateParticipantService = async (
  id: number,
  payload: ParticipantUpdateRequestDTO,
): Promise<ParticipantSingleResponseDTO> => {
  if (payload.id !== id) {
    throw new ApiError(400, "Participant ID mismatch");
  }

  const existing = await ParticipantsRepo.findById(id);
  if (!existing) {
    throw new ApiError(404, "Participant not found");
  }

  if (payload.postal !== existing.postal) {
    const postal = await PostalsRepo.findByCode(payload.postal);
    if (!postal) {
      throw new ApiError(404, "Postal code not found");
    }
  }

  if (payload.email !== existing.email) {
    const duplicateEmail = await ParticipantsRepo.findOne({
      where: {
        email: payload.email,
        id: { not: id },
        deletedAt: null,
      },
    });
    if (duplicateEmail) {
      throw new ApiError(409, "Email already in use");
    }
  }

  const userId =
    payload.user_id && payload.user_id > 0 ? payload.user_id : null;

  const updated = await ParticipantsRepo.update({
    where: { id },
    data: {
      name: payload.name,
      userId,
      email: payload.email,
      postal: payload.postal,
      isOmitsClass: payload.is_omits_class ?? existing.isOmitsClass,
      myItsPass: payload.my_its_pass ?? existing.myItsPass,
      phone: payload.phone,
      instanceName: payload.instance_name,
      instanceAddress: payload.instance_address,
      detail: {
        upsert: {
          create: {
            guardianPhone: payload.participant_detail.guardian_phone || null,
            studentId: payload.participant_detail.student_id,
            studentIdUrl: payload.participant_detail.student_id_url,
            status: payload.participant_detail.status,
            type: payload.participant_detail.type,
            subType: payload.participant_detail.sub_type,
          },
          update: {
            guardianPhone: payload.participant_detail.guardian_phone || null,
            studentId: payload.participant_detail.student_id,
            studentIdUrl: payload.participant_detail.student_id_url,
            status: payload.participant_detail.status,
            type: payload.participant_detail.type,
            subType: payload.participant_detail.sub_type,
          },
        },
      },
    },
    include: participantWithRelationsInclude,
  });

  cache.delByPrefix(PARTICIPANTS_CACHE_PREFIX);

  return successResponse(
    200,
    "Participant updated successfully",
    mapParticipantToResponse(updated),
  );
};

export const getAnnouncementService = async (
  _query: AnnouncementQueryDTO,
): Promise<AnnouncementResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

export const createParticipantService = async (
  _user: JWTPayload,
  _payload: ParticipantCreateRequestDTO,
): Promise<ParticipantSingleResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

export const bulkCreateParticipantsService = async (
  _user: JWTPayload,
  _payload: ParticipantBulkCreateRequestDTO,
): Promise<ParticipantBulkResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

import { JWTPayload } from "../constants/jwt";
import {
  AnnouncementResponseDTO,
  GetAllParticipantsResponseDTO,
  GetMyParticipantsResponseDTO,
  ParticipantBulkResponseDTO,
  ParticipantSingleResponseDTO,
} from "../dto/response/participants/participant.response.dto";
import { ApiError } from "../utils/error-handler";
import {
  AnnouncementQueryDTO,
  ParticipantBulkCreateRequestDTO,
  ParticipantCreateRequestDTO,
  ParticipantQueryDTO,
  ParticipantUpdateRequestDTO,
} from "../validations/participants.schema";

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

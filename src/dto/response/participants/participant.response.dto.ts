import {
  AnnouncementDataType,
  BulkParticipantCreatedDataType,
  ParticipantResponseType,
} from "../../../types/participant";
import { ApiResponseDTO } from "../api-response.dto";
import { PaginatedItemsDTO } from "../pagination.response.dto";

export type GetMyParticipantsResponseDTO = ApiResponseDTO<
  ParticipantResponseType[]
>;

export type GetAllParticipantsResponseDTO = ApiResponseDTO<
  PaginatedItemsDTO<{
    participants: ParticipantResponseType[];
  }>
>;

export type ParticipantSingleResponseDTO =
  ApiResponseDTO<ParticipantResponseType>;

export type ParticipantBulkResponseDTO =
  ApiResponseDTO<BulkParticipantCreatedDataType>;

export type AnnouncementResponseDTO = ApiResponseDTO<AnnouncementDataType>;

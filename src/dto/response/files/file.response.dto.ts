import { FileDownloadDataType, FileUploadDataType } from "../../../types/file";
import { ApiResponseDTO } from "../api-response.dto";

export type FileUploadResponseDTO = ApiResponseDTO<FileUploadDataType>;
export type FileDownloadResponseDTO = ApiResponseDTO<FileDownloadDataType>;

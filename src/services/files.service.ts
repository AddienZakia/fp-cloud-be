import {
  FileDownloadResponseDTO,
  FileUploadResponseDTO,
} from "../dto/response/files/file.response.dto";
import { ApiError } from "../utils/error-handler";
import { FileDownloadRequestDTO } from "../validations/files.schema";

export const uploadFileService = async (
  _file: Express.Multer.File | undefined,
): Promise<FileUploadResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

export const downloadFileService = async (
  _payload: FileDownloadRequestDTO,
): Promise<FileDownloadResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

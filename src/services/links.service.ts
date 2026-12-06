import { ShortlinkResponseDTO } from "../dto/response/links/shortlink.response.dto";
import { ApiError } from "../utils/error-handler";

export const getOriginalLinkService = async (
  _shortenLink: string,
): Promise<ShortlinkResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

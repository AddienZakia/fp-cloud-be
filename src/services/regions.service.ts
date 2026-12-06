import { RegionResponseDTO } from "../dto/response/regions/region.response.dto";
import { ApiError } from "../utils/error-handler";

export const getRegionByCodeService = async (
  _code: number,
): Promise<RegionResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

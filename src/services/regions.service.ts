import { RegionResponseDTO } from "../dto/response/regions/region.response.dto";
import { PostalsRepo } from "../repositories/postals.repositories";
import { ApiError } from "../utils/error-handler";
import { successResponse } from "../utils/success-response";

export const getRegionByCodeService = async (
  code: number,
): Promise<RegionResponseDTO> => {
  const postal = await PostalsRepo.findByCode(code);
  if (!postal) {
    throw new ApiError(404, "Region not found");
  }

  return successResponse(200, "Region fetched successfully", {
    code: postal.code,
    district: postal.district,
    regency: postal.regency,
    province: postal.province,
    region: postal.region,
  });
};

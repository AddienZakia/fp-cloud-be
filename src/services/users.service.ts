import { JWTPayload } from "../constants/jwt";
import { GetMeResponseDTO } from "../dto/response/users/get-me.response.dto";
import { ApiError } from "../utils/error-handler";

export const getMeService = async (
  _user: JWTPayload,
): Promise<GetMeResponseDTO> => {
  throw new ApiError(501, "Not implemented");
};

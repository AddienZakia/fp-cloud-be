import { JWTPayload } from "../constants/jwt";
import { GetMeResponseDTO } from "../dto/response/users/get-me.response.dto";
import { UsersRepo } from "../repositories/users.repositories";
import { ApiError } from "../utils/error-handler";
import { successResponse } from "../utils/success-response";

export const getMeService = async (
  user: JWTPayload,
): Promise<GetMeResponseDTO> => {
  const userId = Number(user.user_id);
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new ApiError(401, "Invalid user token");
  }

  const foundUser = await UsersRepo.findById(userId);
  if (!foundUser) {
    throw new ApiError(404, "User not found");
  }

  return successResponse(200, "User fetched successfully", {
    id: foundUser.id,
    name: foundUser.name,
    email: foundUser.email,
    is_verified: foundUser.isVerified,
  });
};

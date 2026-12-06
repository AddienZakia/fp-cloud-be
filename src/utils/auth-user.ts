import { User } from "@prisma/client";
import { JWTPayload } from "../constants/jwt";
import { UsersRepo } from "../repositories/users.repositories";
import { ApiError } from "./error-handler";

/**
 * Validates that the authenticated JWT belongs to an existing, email-verified user.
 */
export const requireVerifiedCreator = async (
  user: JWTPayload,
): Promise<User> => {
  const creatorId = Number(user.user_id);
  if (!Number.isInteger(creatorId) || creatorId <= 0) {
    throw new ApiError(401, "Invalid user token");
  }

  const creator = await UsersRepo.findById(creatorId);
  if (!creator) {
    throw new ApiError(404, "User not found");
  }

  if (!creator.isVerified) {
    throw new ApiError(403, "User email is not verified");
  }

  return creator;
};

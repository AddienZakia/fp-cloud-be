import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { config } from "../config/config";
import { JWTPayload, UserRole } from "../constants/jwt";
import { UsersRepo } from "../repositories/users.repositories";
import { ApiError } from "../utils/error-handler";
import { successResponse } from "../utils/success-response";
import {
  LoginRequestDTO,
  RegisterRequestDTO,
} from "../validations/auth.schema";

const ADMIN_EMAILS = new Set(["admin@omits.id"]);

const resolveUserRole = (email: string): UserRole => {
  return ADMIN_EMAILS.has(email.toLowerCase()) ? "admin" : "user";
};

const signAccessToken = (userId: number, email: string, role: UserRole) => {
  const payload: JWTPayload = {
    user_id: String(userId),
    user_email: email,
    role,
  };
  return jwt.sign(payload, process.env.JWT_SECRET || config.JWT_SECRET, {
    expiresIn: "7d",
  });
};

export const loginService = async (payload: LoginRequestDTO) => {
  const normalizedEmail = payload.email.trim().toLowerCase();
  const user = await UsersRepo.findOne({
    where: { email: normalizedEmail, deletedAt: null },
  });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isValidPassword = await bcrypt.compare(payload.password, user.password);
  if (!isValidPassword) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isVerified) {
    throw new ApiError(403, "User email is not verified");
  }

  const role = resolveUserRole(user.email);
  const token = signAccessToken(user.id, user.email, role);

  return successResponse(200, "Login successful", {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role,
      is_verified: user.isVerified,
    },
  });
};

export const registerService = async (payload: RegisterRequestDTO) => {
  const normalizedEmail = payload.email.trim().toLowerCase();
  const existing = await UsersRepo.findOne({
    where: { email: normalizedEmail, deletedAt: null },
  });

  if (existing) {
    throw new ApiError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);
  const user = await UsersRepo.create({
    data: {
      name: payload.name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      isVerified: true,
    },
  });

  const role = resolveUserRole(user.email);
  const token = signAccessToken(user.id, user.email, role);

  return successResponse(201, "User registered successfully", {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role,
      is_verified: user.isVerified,
    },
  });
};

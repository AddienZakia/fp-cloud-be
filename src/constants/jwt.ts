export type UserRole = "user" | "admin" | "participant";

export type JWTPayload = {
  user_id: string;
  user_email: string;
  participant_id?: string;
  team_id?: string;
  role: UserRole;
  iat?: number;
  exp?: number;
};

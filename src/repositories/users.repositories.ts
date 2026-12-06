import { Prisma, User } from "@prisma/client";
import prisma from "../utils/prisma";

export const UsersRepo = {
  async findById(id: number): Promise<User | null> {
    return prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
  },

  async findOne<T extends Prisma.UserFindFirstArgs>(
    args: T,
  ): Promise<Prisma.UserGetPayload<T> | null> {
    return prisma.user.findFirst(
      args,
    ) as Promise<Prisma.UserGetPayload<T> | null>;
  },
};

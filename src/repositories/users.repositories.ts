import { Prisma, User } from "@prisma/client";
import prisma from "../utils/prisma";

export const UsersRepo = {
  async findById(id: number): Promise<User | null> {
    return prisma.user.findFirst({
      where: { id, deletedAt: null },
    });
  },

  async findOne<T extends Prisma.UserFindFirstArgs>(
    args: Prisma.SelectSubset<T, Prisma.UserFindFirstArgs>,
  ): Promise<Prisma.UserGetPayload<T> | null> {
    return prisma.user.findFirst(args);
  },
};

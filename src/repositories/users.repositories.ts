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

  async create<T extends Prisma.UserCreateArgs>(
    args: T,
  ): Promise<Prisma.UserGetPayload<T>> {
    return (await prisma.user.create(
      args,
    )) as unknown as Prisma.UserGetPayload<T>;
  },
};

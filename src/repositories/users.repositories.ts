import { Prisma, User } from "@prisma/client";

export const UsersRepo = {
  async findById(_id: number): Promise<User | null> {
    throw new Error("Not implemented");
  },

  async findOne<T extends Prisma.UserFindFirstArgs>(
    _args: T,
  ): Promise<Prisma.UserGetPayload<T> | null> {
    throw new Error("Not implemented");
  },
};

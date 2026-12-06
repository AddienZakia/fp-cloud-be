import { Postal, Prisma } from "@prisma/client";

export const PostalsRepo = {
  async findByCode(_code: number): Promise<Postal | null> {
    throw new Error("Not implemented");
  },

  async findOne<T extends Prisma.PostalFindFirstArgs>(
    _args: T,
  ): Promise<Prisma.PostalGetPayload<T> | null> {
    throw new Error("Not implemented");
  },
};

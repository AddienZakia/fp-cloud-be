import { Postal, Prisma } from "@prisma/client";
import prisma from "../utils/prisma";

export const PostalsRepo = {
  async findByCode(code: number): Promise<Postal | null> {
    return prisma.postal.findUnique({
      where: { code },
    });
  },

  async findOne<T extends Prisma.PostalFindFirstArgs>(
    args: T,
  ): Promise<Prisma.PostalGetPayload<T> | null> {
    return prisma.postal.findFirst(
      args,
    ) as Promise<Prisma.PostalGetPayload<T> | null>;
  },
};

import { Postal, Prisma } from "@prisma/client";
import prisma from "../utils/prisma";

export const PostalsRepo = {
  async findByCode(code: number): Promise<Postal | null> {
    return prisma.postal.findUnique({
      where: { code },
    });
  },

  async findOne<T extends Prisma.PostalFindFirstArgs>(
    args: Prisma.SelectSubset<T, Prisma.PostalFindFirstArgs>,
  ): Promise<Prisma.PostalGetPayload<T> | null> {
    return prisma.postal.findFirst(args);
  },
};

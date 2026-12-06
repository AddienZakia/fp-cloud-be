import { Detail, Prisma } from "@prisma/client";
import prisma from "../utils/prisma";

export const DetailsRepo = {
  async findByParticipantId(participantId: number): Promise<Detail | null> {
    return prisma.detail.findFirst({
      where: { participantId, deletedAt: null },
    });
  },

  async create<T extends Prisma.DetailCreateArgs>(
    args: Prisma.SelectSubset<T, Prisma.DetailCreateArgs>,
  ): Promise<Prisma.DetailGetPayload<T>> {
    return prisma.detail.create(args);
  },

  async update<T extends Prisma.DetailUpdateArgs>(
    args: Prisma.SelectSubset<T, Prisma.DetailUpdateArgs>,
  ): Promise<Prisma.DetailGetPayload<T>> {
    return prisma.detail.update(args);
  },

  async updateManyStatusByParticipantIds(
    participantIds: number[],
    status: string,
  ): Promise<Prisma.BatchPayload> {
    return prisma.detail.updateMany({
      where: {
        participantId: { in: participantIds },
        deletedAt: null,
      },
      data: { status },
    });
  },
};

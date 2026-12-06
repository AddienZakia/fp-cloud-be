import { Detail, Prisma } from "@prisma/client";
import prisma from "../utils/prisma";

export const DetailsRepo = {
  async findByParticipantId(participantId: number): Promise<Detail | null> {
    return prisma.detail.findFirst({
      where: { participantId, deletedAt: null },
    });
  },

  async create<T extends Prisma.DetailCreateArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.DetailGetPayload<T>> {
    const client = tx ?? prisma;
    return (await client.detail.create(
      args,
    )) as unknown as Prisma.DetailGetPayload<T>;
  },

  async update<T extends Prisma.DetailUpdateArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.DetailGetPayload<T>> {
    const client = tx ?? prisma;
    return (await client.detail.update(
      args,
    )) as unknown as Prisma.DetailGetPayload<T>;
  },

  async updateManyStatusByParticipantIds(
    participantIds: number[],
    status: string,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.BatchPayload> {
    const client = tx ?? prisma;
    return client.detail.updateMany({
      where: {
        participantId: { in: participantIds },
        deletedAt: null,
      },
      data: { status },
    });
  },
};

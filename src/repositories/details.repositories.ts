import { Detail, Prisma } from "@prisma/client";

export const DetailsRepo = {
  async findByParticipantId(_participantId: number): Promise<Detail | null> {
    throw new Error("Not implemented");
  },

  async create<T extends Prisma.DetailCreateArgs>(
    _args: T,
  ): Promise<Prisma.DetailGetPayload<T>> {
    throw new Error("Not implemented");
  },

  async update<T extends Prisma.DetailUpdateArgs>(
    _args: T,
  ): Promise<Prisma.DetailGetPayload<T>> {
    throw new Error("Not implemented");
  },

  async updateManyStatusByParticipantIds(
    _participantIds: number[],
    _status: string,
  ): Promise<Prisma.BatchPayload> {
    throw new Error("Not implemented");
  },
};

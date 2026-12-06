import { Participant, Prisma } from "@prisma/client";
import prisma from "../utils/prisma";

export type ParticipantWithDetails = Prisma.ParticipantGetPayload<{
  include: { detail: true; postalDetail: true };
}>;

export const ParticipantsRepo = {
  async findById(id: number): Promise<Participant | null> {
    return prisma.participant.findFirst({
      where: { id, deletedAt: null },
    });
  },

  async findByCreatorId(creatorId: number): Promise<Participant[]> {
    return prisma.participant.findMany({
      where: { creatorId, deletedAt: null },
    });
  },

  async findByParticipantNumberAndPostal(
    participantNumber: string,
    postal: number,
  ): Promise<ParticipantWithDetails | null> {
    return prisma.participant.findFirst({
      where: {
        participantNumber,
        postal,
        deletedAt: null,
      },
      include: {
        detail: true,
        postalDetail: true,
      },
    });
  },

  async findOne<T extends Prisma.ParticipantFindFirstArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.ParticipantGetPayload<T> | null> {
    const client = tx ?? prisma;
    return (await client.participant.findFirst(
      args,
    )) as unknown as Prisma.ParticipantGetPayload<T> | null;
  },

  async paginate<
    T extends Prisma.ParticipantFindManyArgs,
    C extends Prisma.ParticipantCountArgs,
  >(
    findArgs: Prisma.SelectSubset<T, Prisma.ParticipantFindManyArgs>,
    countArgs: Prisma.SelectSubset<C, Prisma.ParticipantCountArgs>,
  ): Promise<{ items: Prisma.ParticipantGetPayload<T>[]; total_data: number }> {
    const [items, total_data] = await Promise.all([
      prisma.participant.findMany(findArgs),
      prisma.participant.count(countArgs as Prisma.ParticipantCountArgs),
    ]);
    return {
      items: items as unknown as Prisma.ParticipantGetPayload<T>[],
      total_data: Number(total_data),
    };
  },

  async create<T extends Prisma.ParticipantCreateArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.ParticipantGetPayload<T>> {
    const client = tx ?? prisma;
    return (await client.participant.create(
      args,
    )) as unknown as Prisma.ParticipantGetPayload<T>;
  },

  async createMany<T extends Prisma.ParticipantCreateManyArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.BatchPayload> {
    const client = tx ?? prisma;
    return client.participant.createMany(args);
  },

  async update<T extends Prisma.ParticipantUpdateArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.ParticipantGetPayload<T>> {
    const client = tx ?? prisma;
    return (await client.participant.update(
      args,
    )) as unknown as Prisma.ParticipantGetPayload<T>;
  },
};

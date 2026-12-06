import { Prisma } from "@prisma/client";
import prisma from "../utils/prisma";

export const participantWithRelationsInclude = {
  detail: true,
  postalDetail: true,
  orderDetails: {
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" as const },
    take: 1,
    include: {
      order: {
        include: {
          paymentHistories: {
            where: { deletedAt: null },
            orderBy: { createdAt: "desc" as const },
            take: 1,
          },
        },
      },
    },
  },
} satisfies Prisma.ParticipantInclude;

export type ParticipantWithRelations = Prisma.ParticipantGetPayload<{
  include: typeof participantWithRelationsInclude;
}>;

export const ParticipantsRepo = {
  async findById(id: number): Promise<ParticipantWithRelations | null> {
    return prisma.participant.findFirst({
      where: { id, deletedAt: null },
      include: participantWithRelationsInclude,
    });
  },

  async findByCreatorId(
    creatorId: number,
  ): Promise<ParticipantWithRelations[]> {
    return prisma.participant.findMany({
      where: { creatorId, deletedAt: null },
      include: participantWithRelationsInclude,
      orderBy: { id: "asc" },
    });
  },

  async findByParticipantNumberAndPostal(
    participantNumber: string,
    postal: number,
  ): Promise<ParticipantWithRelations | null> {
    return prisma.participant.findFirst({
      where: { participantNumber, postal, deletedAt: null },
      include: participantWithRelationsInclude,
    });
  },

  async findOne<T extends Prisma.ParticipantFindFirstArgs>(
    args: Prisma.SelectSubset<T, Prisma.ParticipantFindFirstArgs>,
  ): Promise<Prisma.ParticipantGetPayload<T> | null> {
    return prisma.participant.findFirst(args);
  },

  async paginate<
    T extends Prisma.ParticipantFindManyArgs,
    C extends Prisma.ParticipantCountArgs,
  >(
    findArgs: Prisma.SelectSubset<T, Prisma.ParticipantFindManyArgs>,
    countArgs: Prisma.SelectSubset<C, Prisma.ParticipantCountArgs>,
  ): Promise<{ items: Prisma.ParticipantGetPayload<T>[]; total_data: number }> {
    const [items, total_data] = await prisma.$transaction([
      prisma.participant.findMany(findArgs),
      prisma.participant.count(countArgs as Prisma.ParticipantCountArgs),
    ]);

    return {
      items: items as Prisma.ParticipantGetPayload<T>[],
      total_data: Number(total_data),
    };
  },

  async create<T extends Prisma.ParticipantCreateArgs>(
    args: Prisma.SelectSubset<T, Prisma.ParticipantCreateArgs>,
  ): Promise<Prisma.ParticipantGetPayload<T>> {
    return prisma.participant.create(args);
  },

  async createMany<T extends Prisma.ParticipantCreateManyArgs>(
    args: Prisma.SelectSubset<T, Prisma.ParticipantCreateManyArgs>,
  ): Promise<Prisma.BatchPayload> {
    return prisma.participant.createMany(args);
  },

  async update<T extends Prisma.ParticipantUpdateArgs>(
    args: Prisma.SelectSubset<T, Prisma.ParticipantUpdateArgs>,
  ): Promise<Prisma.ParticipantGetPayload<T>> {
    return prisma.participant.update(args);
  },
};

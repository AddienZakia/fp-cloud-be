import { Prisma, Team } from "@prisma/client";
import prisma from "../utils/prisma";

export const TeamsRepo = {
  async findByLeaderOrMemberId(participantId: number): Promise<Team | null> {
    return prisma.team.findFirst({
      where: {
        deletedAt: null,
        OR: [{ leaderId: participantId }, { memberId: participantId }],
      },
    });
  },

  async create<T extends Prisma.TeamCreateArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.TeamGetPayload<T>> {
    const client = tx ?? prisma;
    return (await client.team.create(
      args,
    )) as unknown as Prisma.TeamGetPayload<T>;
  },
};

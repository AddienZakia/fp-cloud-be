import { Prisma, Team } from "@prisma/client";

export const TeamsRepo = {
  async findByLeaderOrMemberId(_participantId: number): Promise<Team | null> {
    throw new Error("Not implemented");
  },

  async create<T extends Prisma.TeamCreateArgs>(
    _args: T,
  ): Promise<Prisma.TeamGetPayload<T>> {
    throw new Error("Not implemented");
  },
};

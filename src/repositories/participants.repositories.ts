import { Participant, Prisma } from "@prisma/client";

export const ParticipantsRepo = {
  async findById(_id: number): Promise<Participant | null> {
    throw new Error("Not implemented");
  },

  async findByCreatorId(_creatorId: number): Promise<Participant[]> {
    throw new Error("Not implemented");
  },

  async findByParticipantNumberAndPostal(
    _participantNumber: string,
    _postal: number,
  ): Promise<Participant | null> {
    throw new Error("Not implemented");
  },

  async findOne<T extends Prisma.ParticipantFindFirstArgs>(
    _args: T,
  ): Promise<Prisma.ParticipantGetPayload<T> | null> {
    throw new Error("Not implemented");
  },

  async paginate<
    T extends Prisma.ParticipantFindManyArgs,
    C extends Prisma.ParticipantCountArgs,
  >(
    _findArgs: Prisma.SelectSubset<T, Prisma.ParticipantFindManyArgs>,
    _countArgs: Prisma.SelectSubset<C, Prisma.ParticipantCountArgs>,
  ): Promise<{ items: Prisma.ParticipantGetPayload<T>[]; total_data: number }> {
    throw new Error("Not implemented");
  },

  async create<T extends Prisma.ParticipantCreateArgs>(
    _args: T,
  ): Promise<Prisma.ParticipantGetPayload<T>> {
    throw new Error("Not implemented");
  },

  async createMany<T extends Prisma.ParticipantCreateManyArgs>(
    _args: T,
  ): Promise<Prisma.BatchPayload> {
    throw new Error("Not implemented");
  },

  async update<T extends Prisma.ParticipantUpdateArgs>(
    _args: T,
  ): Promise<Prisma.ParticipantGetPayload<T>> {
    throw new Error("Not implemented");
  },
};

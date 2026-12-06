import { ParticipantCounterCode } from "@prisma/client";

export const ParticipantCounterRepo = {
  async findByRegionAndCompetition(
    _regionCode: string,
    _competitionCode: string,
  ): Promise<ParticipantCounterCode | null> {
    throw new Error("Not implemented");
  },

  async incrementLastNumber(
    _regionCode: string,
    _competitionCode: string,
  ): Promise<ParticipantCounterCode> {
    throw new Error("Not implemented");
  },
};

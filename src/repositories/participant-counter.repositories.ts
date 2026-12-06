import { ParticipantCounterCode, Prisma } from "@prisma/client";
import prisma from "../utils/prisma";

export const ParticipantCounterRepo = {
  async findByRegionAndCompetition(
    regionCode: string,
    competitionCode: string,
    tx?: Prisma.TransactionClient,
  ): Promise<ParticipantCounterCode | null> {
    const client = tx ?? prisma;
    return client.participantCounterCode.findUnique({
      where: {
        regionCode_competitionCode: {
          regionCode,
          competitionCode,
        },
      },
    });
  },

  async incrementLastNumber(
    regionCode: string,
    competitionCode: string,
    tx?: Prisma.TransactionClient,
    defaults?: { region: string; competitionName: string },
  ): Promise<ParticipantCounterCode> {
    const client = tx ?? prisma;
    return client.participantCounterCode.upsert({
      where: {
        regionCode_competitionCode: {
          regionCode,
          competitionCode,
        },
      },
      update: {
        lastNumber: {
          increment: 1,
        },
      },
      create: {
        regionCode,
        competitionCode,
        region: defaults?.region ?? regionCode,
        competitionName: defaults?.competitionName ?? competitionCode,
        lastNumber: 1,
      },
    });
  },
};

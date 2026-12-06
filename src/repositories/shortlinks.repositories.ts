import { Shortlink } from "@prisma/client";
import prisma from "../utils/prisma";

export const ShortlinksRepo = {
  async findByShortenLink(shortenLink: string): Promise<Shortlink | null> {
    return prisma.shortlink.findFirst({
      where: { shortenLink, deletedAt: null },
    });
  },

  async incrementVisits(id: number): Promise<Shortlink> {
    return prisma.shortlink.update({
      where: { id },
      data: { visits: { increment: 1 } },
    });
  },

  async findAndIncrementVisitsByShortenLink(
    shortenLink: string,
  ): Promise<Shortlink | null> {
    return prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<{ id: number }[]>`
        SELECT id
        FROM shortlinks
        WHERE shorten_link = ${shortenLink}
          AND deleted_at IS NULL
        FOR UPDATE
      `;

      const row = rows[0];
      if (!row) {
        return null;
      }

      return tx.shortlink.update({
        where: { id: row.id },
        data: { visits: { increment: 1 } },
      });
    });
  },
};

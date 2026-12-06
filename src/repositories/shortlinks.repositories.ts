import { Shortlink } from "@prisma/client";

export const ShortlinksRepo = {
  async findByShortenLink(_shortenLink: string): Promise<Shortlink | null> {
    throw new Error("Not implemented");
  },

  async incrementVisits(_id: number): Promise<Shortlink> {
    throw new Error("Not implemented");
  },
};

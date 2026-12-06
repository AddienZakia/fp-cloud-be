import { Order, Prisma } from "@prisma/client";
import prisma from "../utils/prisma";

export const OrdersRepo = {
  async findByInvoiceNumber(invoiceNumber: string): Promise<Order | null> {
    return prisma.order.findFirst({
      where: { invoiceNumber, deletedAt: null },
    });
  },

  async create<T extends Prisma.OrderCreateArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.OrderGetPayload<T>> {
    const client = tx ?? prisma;
    return (await client.order.create(
      args,
    )) as unknown as Prisma.OrderGetPayload<T>;
  },
};

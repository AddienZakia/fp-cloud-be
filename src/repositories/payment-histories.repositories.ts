import { PaymentHistory, Prisma } from "@prisma/client";
import prisma from "../utils/prisma";

export const PaymentHistoriesRepo = {
  async findByOrderId(orderId: string): Promise<PaymentHistory | null> {
    return prisma.paymentHistory.findFirst({
      where: { orderId, deletedAt: null },
      orderBy: { id: "desc" },
    });
  },

  async create<T extends Prisma.PaymentHistoryCreateArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.PaymentHistoryGetPayload<T>> {
    const client = tx ?? prisma;
    return (await client.paymentHistory.create(
      args,
    )) as unknown as Prisma.PaymentHistoryGetPayload<T>;
  },

  async update<T extends Prisma.PaymentHistoryUpdateArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.PaymentHistoryGetPayload<T>> {
    const client = tx ?? prisma;
    return (await client.paymentHistory.update(
      args,
    )) as unknown as Prisma.PaymentHistoryGetPayload<T>;
  },
};

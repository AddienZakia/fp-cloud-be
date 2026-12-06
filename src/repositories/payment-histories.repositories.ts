import { PaymentHistory, Prisma } from "@prisma/client";

export const PaymentHistoriesRepo = {
  async findByOrderId(_orderId: string): Promise<PaymentHistory | null> {
    throw new Error("Not implemented");
  },

  async create<T extends Prisma.PaymentHistoryCreateArgs>(
    _args: T,
  ): Promise<Prisma.PaymentHistoryGetPayload<T>> {
    throw new Error("Not implemented");
  },

  async update<T extends Prisma.PaymentHistoryUpdateArgs>(
    _args: T,
  ): Promise<Prisma.PaymentHistoryGetPayload<T>> {
    throw new Error("Not implemented");
  },
};

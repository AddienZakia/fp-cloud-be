import { Order, Prisma } from "@prisma/client";

export const OrdersRepo = {
  async findByInvoiceNumber(_invoiceNumber: string): Promise<Order | null> {
    throw new Error("Not implemented");
  },

  async create<T extends Prisma.OrderCreateArgs>(
    _args: T,
  ): Promise<Prisma.OrderGetPayload<T>> {
    throw new Error("Not implemented");
  },
};

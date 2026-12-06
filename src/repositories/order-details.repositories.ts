import { OrderDetail, Prisma } from "@prisma/client";

export const OrderDetailsRepo = {
  async findByOrderId(_orderId: string): Promise<OrderDetail[]> {
    throw new Error("Not implemented");
  },

  async createMany<T extends Prisma.OrderDetailCreateManyArgs>(
    _args: T,
  ): Promise<Prisma.BatchPayload> {
    throw new Error("Not implemented");
  },
};

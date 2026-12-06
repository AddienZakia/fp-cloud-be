import { OrderDetail, Prisma } from "@prisma/client";
import prisma from "../utils/prisma";

export const OrderDetailsRepo = {
  async findByOrderId(
    orderId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<OrderDetail[]> {
    const client = tx ?? prisma;
    return client.orderDetail.findMany({
      where: { orderId, deletedAt: null },
    });
  },

  async createMany<T extends Prisma.OrderDetailCreateManyArgs>(
    args: T,
    tx?: Prisma.TransactionClient,
  ): Promise<Prisma.BatchPayload> {
    const client = tx ?? prisma;
    return client.orderDetail.createMany(args);
  },
};

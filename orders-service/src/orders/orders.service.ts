import { Injectable, NotFoundException, BadRequestException, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { PrismaService } from '../prisma/prisma.service';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('PRODUCTS_SERVICE') private readonly productsClient: ClientProxy,
    @Inject('NOTIFICATIONS_SERVICE') private readonly notificationsClient: ClientProxy,
  ) {}

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        skip,
        take: limit,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count(),
    ]);

    return { data: orders, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return order;
  }

  async findByUser(userId: string) {
    return this.prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: { userId: string; items: Array<{ productId: string; quantity: number; price: number }>; shippingAddress?: string }) {
    // Validate stock for all items
    for (const item of data.items) {
      try {
        const stockCheck = await firstValueFrom(
          this.productsClient.send('products.checkStock', {
            productId: item.productId,
            quantity: item.quantity,
          }),
        );

        if (!stockCheck.available) {
          throw new BadRequestException(`Product ${item.productId} has insufficient stock`);
        }
      } catch (error) {
        throw new BadRequestException(`Failed to check stock for product ${item.productId}`);
      }
    }

    // Calculate total
    const total = data.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Create order
    const order = await this.prisma.order.create({
      data: {
        userId: data.userId,
        total,
        shippingAddress: data.shippingAddress,
        items: {
          create: data.items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: { items: true },
    });

    // Decrease stock for all items
    for (const item of data.items) {
      try {
        await firstValueFrom(
          this.productsClient.send('products.decreaseStock', {
            productId: item.productId,
            quantity: item.quantity,
          }),
        );
      } catch (error) {
        console.error(`Failed to decrease stock for product ${item.productId}:`, error);
      }
    }

    // Send notification (fire and forget)
    this.notificationsClient.emit('order.created', {
      orderId: order.id,
      userId: data.userId,
      total: order.total,
    });

    return order;
  }

  async updateStatus(id: string, status: string) {
    const order = await this.findOne(id);

    const updatedOrder = await this.prisma.order.update({
      where: { id: order.id },
      data: { status },
      include: { items: true },
    });

    // Send notification (fire and forget)
    this.notificationsClient.emit('order.updated', {
      orderId: updatedOrder.id,
      userId: updatedOrder.userId,
      status: updatedOrder.status,
    });

    return updatedOrder;
  }
}

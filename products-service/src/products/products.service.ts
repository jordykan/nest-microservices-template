import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        skip,
        take: limit,
        include: { categories: { include: { category: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count(),
    ]);

    return { data: products, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { categories: { include: { category: true } } },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return product;
  }

  async create(data: { name: string; description: string; price: number; stock: number; categoryIds?: string[] }) {
    const { categoryIds, ...productData } = data;

    return this.prisma.product.create({
      data: {
        ...productData,
        categories: categoryIds ? {
          create: categoryIds.map(categoryId => ({ categoryId }))
        } : undefined,
      },
      include: { categories: { include: { category: true } } },
    });
  }

  async update(id: string, data: { name?: string; description?: string; price?: number; stock?: number; categoryIds?: string[] }) {
    await this.findOne(id);
    const { categoryIds, ...productData } = data;

    return this.prisma.product.update({
      where: { id },
      data: {
        ...productData,
        categories: categoryIds ? {
          deleteMany: {},
          create: categoryIds.map(categoryId => ({ categoryId }))
        } : undefined,
      },
      include: { categories: { include: { category: true } } },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.product.delete({ where: { id } });
    return { message: 'Product deleted successfully' };
  }

  async search(query: { search?: string; categoryId?: string; minPrice?: number; maxPrice?: number }) {
    const where: any = {};

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.categoryId) {
      where.categories = { some: { categoryId: query.categoryId } };
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.price = {};
      if (query.minPrice !== undefined) where.price.gte = query.minPrice;
      if (query.maxPrice !== undefined) where.price.lte = query.maxPrice;
    }

    return this.prisma.product.findMany({
      where,
      include: { categories: { include: { category: true } } },
    });
  }

  async checkStock(productId: string, quantity: number) {
    const product = await this.findOne(productId);
    return { available: product.stock >= quantity, stock: product.stock };
  }

  async decreaseStock(productId: string, quantity: number) {
    const product = await this.findOne(productId);

    if (product.stock < quantity) {
      throw new BadRequestException(`Insufficient stock for product ${productId}`);
    }

    return this.prisma.product.update({
      where: { id: productId },
      data: { stock: { decrement: quantity } },
    });
  }
}

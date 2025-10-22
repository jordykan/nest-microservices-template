import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [profiles, total] = await Promise.all([
      this.prisma.userProfile.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.userProfile.count(),
    ]);

    return {
      data: profiles,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const profile = await this.prisma.userProfile.findUnique({
      where: { id },
    });

    if (!profile) {
      throw new NotFoundException(`User profile with ID ${id} not found`);
    }

    return profile;
  }

  async findByUserId(userId: string) {
    return this.prisma.userProfile.findUnique({
      where: { userId },
    });
  }

  async create(data: {
    userId: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    bio?: string;
  }) {
    return this.prisma.userProfile.create({
      data,
    });
  }

  async update(
    id: string,
    data: {
      firstName?: string;
      lastName?: string;
      avatar?: string;
      bio?: string;
    },
  ) {
    const profile = await this.findOne(id);

    return this.prisma.userProfile.update({
      where: { id: profile.id },
      data,
    });
  }

  async remove(id: string) {
    const profile = await this.findOne(id);

    await this.prisma.userProfile.delete({
      where: { id: profile.id },
    });

    return { message: 'User profile deleted successfully' };
  }
}

import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    userProfile: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return paginated user profiles', async () => {
      const mockProfiles = [
        { id: '1', userId: 'user1', firstName: 'John', lastName: 'Doe' },
        { id: '2', userId: 'user2', firstName: 'Jane', lastName: 'Smith' },
      ];

      mockPrismaService.userProfile.findMany.mockResolvedValue(mockProfiles);
      mockPrismaService.userProfile.count.mockResolvedValue(2);

      const result = await service.findAll(1, 10);

      expect(result.data).toEqual(mockProfiles);
      expect(result.total).toBe(2);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });
  });

  describe('findOne', () => {
    it('should return a user profile by id', async () => {
      const mockProfile = {
        id: '1',
        userId: 'user1',
        firstName: 'John',
        lastName: 'Doe',
      };

      mockPrismaService.userProfile.findUnique.mockResolvedValue(mockProfile);

      const result = await service.findOne('1');

      expect(result).toEqual(mockProfile);
    });

    it('should throw NotFoundException when profile does not exist', async () => {
      mockPrismaService.userProfile.findUnique.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create a new user profile', async () => {
      const createDto = {
        userId: 'user1',
        firstName: 'John',
        lastName: 'Doe',
      };

      const mockProfile = { id: '1', ...createDto };

      mockPrismaService.userProfile.create.mockResolvedValue(mockProfile);

      const result = await service.create(createDto);

      expect(result).toEqual(mockProfile);
      expect(mockPrismaService.userProfile.create).toHaveBeenCalledWith({
        data: createDto,
      });
    });
  });

  describe('update', () => {
    it('should update a user profile', async () => {
      const mockProfile = {
        id: '1',
        userId: 'user1',
        firstName: 'John',
        lastName: 'Doe',
      };

      const updateDto = { firstName: 'Johnny' };
      const updatedProfile = { ...mockProfile, ...updateDto };

      mockPrismaService.userProfile.findUnique.mockResolvedValue(mockProfile);
      mockPrismaService.userProfile.update.mockResolvedValue(updatedProfile);

      const result = await service.update('1', updateDto);

      expect(result).toEqual(updatedProfile);
    });

    it('should throw NotFoundException when profile does not exist', async () => {
      mockPrismaService.userProfile.findUnique.mockResolvedValue(null);

      await expect(service.update('non-existent', {})).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete a user profile', async () => {
      const mockProfile = { id: '1', userId: 'user1' };

      mockPrismaService.userProfile.findUnique.mockResolvedValue(mockProfile);
      mockPrismaService.userProfile.delete.mockResolvedValue(mockProfile);

      const result = await service.remove('1');

      expect(result.message).toBe('User profile deleted successfully');
    });

    it('should throw NotFoundException when profile does not exist', async () => {
      mockPrismaService.userProfile.findUnique.mockResolvedValue(null);

      await expect(service.remove('non-existent')).rejects.toThrow(NotFoundException);
    });
  });
});

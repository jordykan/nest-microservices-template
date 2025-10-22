import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  async findAll(@Query('page') page: string, @Query('limit') limit: string) {
    const usersServiceUrl = this.configService.get('USERS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.get(`${usersServiceUrl}/users`, { params: { page, limit } }),
    );
    return response.data;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const usersServiceUrl = this.configService.get('USERS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.get(`${usersServiceUrl}/users/${id}`),
    );
    return response.data;
  }

  @Post()
  async create(@Body() createDto: any) {
    const usersServiceUrl = this.configService.get('USERS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.post(`${usersServiceUrl}/users`, createDto),
    );
    return response.data;
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateDto: any) {
    const usersServiceUrl = this.configService.get('USERS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.put(`${usersServiceUrl}/users/${id}`, updateDto),
    );
    return response.data;
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const usersServiceUrl = this.configService.get('USERS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.delete(`${usersServiceUrl}/users/${id}`),
    );
    return response.data;
  }
}

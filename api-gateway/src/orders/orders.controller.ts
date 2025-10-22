import { Controller, Get, Post, Put, Body, Param, Query, UseGuards } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  async findAll(@Query('page') page: string, @Query('limit') limit: string) {
    const ordersServiceUrl = this.configService.get('ORDERS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.get(`${ordersServiceUrl}/orders`, { params: { page, limit } }),
    );
    return response.data;
  }

  @Get('user/:userId')
  async findByUser(@Param('userId') userId: string) {
    const ordersServiceUrl = this.configService.get('ORDERS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.get(`${ordersServiceUrl}/orders/user/${userId}`),
    );
    return response.data;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const ordersServiceUrl = this.configService.get('ORDERS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.get(`${ordersServiceUrl}/orders/${id}`),
    );
    return response.data;
  }

  @Post()
  async create(@Body() createDto: any) {
    const ordersServiceUrl = this.configService.get('ORDERS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.post(`${ordersServiceUrl}/orders`, createDto),
    );
    return response.data;
  }

  @Put(':id/status')
  async updateStatus(@Param('id') id: string, @Body() updateStatusDto: any) {
    const ordersServiceUrl = this.configService.get('ORDERS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.put(`${ordersServiceUrl}/orders/${id}/status`, updateStatusDto),
    );
    return response.data;
  }
}

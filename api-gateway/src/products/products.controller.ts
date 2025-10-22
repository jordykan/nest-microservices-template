import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  async findAll(@Query('page') page: string, @Query('limit') limit: string) {
    const productsServiceUrl = this.configService.get('PRODUCTS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.get(`${productsServiceUrl}/products`, { params: { page, limit } }),
    );
    return response.data;
  }

  @Get('search')
  async search(@Query() query: any) {
    const productsServiceUrl = this.configService.get('PRODUCTS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.get(`${productsServiceUrl}/products/search`, { params: query }),
    );
    return response.data;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const productsServiceUrl = this.configService.get('PRODUCTS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.get(`${productsServiceUrl}/products/${id}`),
    );
    return response.data;
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() createDto: any) {
    const productsServiceUrl = this.configService.get('PRODUCTS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.post(`${productsServiceUrl}/products`, createDto),
    );
    return response.data;
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() updateDto: any) {
    const productsServiceUrl = this.configService.get('PRODUCTS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.put(`${productsServiceUrl}/products/${id}`, updateDto),
    );
    return response.data;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {
    const productsServiceUrl = this.configService.get('PRODUCTS_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.delete(`${productsServiceUrl}/products/${id}`),
    );
    return response.data;
  }
}

import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async findAll(@Query('page') page: string = '1', @Query('limit') limit: string = '10') {
    return this.productsService.findAll(parseInt(page), parseInt(limit));
  }

  @Get('search')
  async search(@Query() query: any) {
    return this.productsService.search(query);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Post()
  async create(@Body() createProductDto: any) {
    return this.productsService.create(createProductDto);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateProductDto: any) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  @MessagePattern('products.findOne')
  async findOneViaRabbitMQ(@Payload() data: { id: string }) {
    return this.productsService.findOne(data.id);
  }

  @MessagePattern('products.checkStock')
  async checkStock(@Payload() data: { productId: string; quantity: number }) {
    return this.productsService.checkStock(data.productId, data.quantity);
  }

  @MessagePattern('products.decreaseStock')
  async decreaseStock(@Payload() data: { productId: string; quantity: number }) {
    return this.productsService.decreaseStock(data.productId, data.quantity);
  }
}

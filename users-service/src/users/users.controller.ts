import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async findAll(@Query('page') page: string = '1', @Query('limit') limit: string = '10') {
    return this.usersService.findAll(parseInt(page), parseInt(limit));
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Post()
  async create(@Body() createProfileDto: any) {
    return this.usersService.create(createProfileDto);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateProfileDto: any) {
    return this.usersService.update(id, updateProfileDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  // RabbitMQ Message Handlers
  @MessagePattern('users.findOne')
  async findOneViaRabbitMQ(@Payload() data: { id: string }) {
    return this.usersService.findOne(data.id);
  }

  @MessagePattern('users.create')
  async createViaRabbitMQ(@Payload() data: any) {
    return this.usersService.create(data);
  }

  @MessagePattern('users.update')
  async updateViaRabbitMQ(@Payload() data: { id: string; updates: any }) {
    return this.usersService.update(data.id, data.updates);
  }
}

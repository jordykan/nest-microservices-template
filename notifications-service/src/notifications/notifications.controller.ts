import { Controller } from '@nestjs/common';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { NotificationsService } from './notifications.service';

@Controller()
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @MessagePattern('notification.send.email')
  async sendEmail(@Payload() data: { to: string; subject: string; template: string; context: any }) {
    return this.notificationsService.sendEmail(data);
  }

  @EventPattern('user.created')
  async handleUserCreated(@Payload() data: { email: string; firstName?: string }) {
    await this.notificationsService.sendWelcomeEmail(data.email, data.firstName || 'User');
  }

  @EventPattern('order.created')
  async handleOrderCreated(@Payload() data: { orderId: string; userId: string; total: number }) {
    console.log('Order created notification:', data);
    // In a real app, fetch user email and send confirmation
  }

  @EventPattern('order.updated')
  async handleOrderUpdated(@Payload() data: { orderId: string; userId: string; status: string }) {
    console.log('Order updated notification:', data);
    // In a real app, fetch user email and send status update
  }
}

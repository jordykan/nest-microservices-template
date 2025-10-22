import { Injectable } from '@nestjs/common';
import { EmailService } from './email.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly emailService: EmailService) {}

  async sendEmail(data: { to: string; subject: string; template: string; context: any }) {
    return this.emailService.sendEmail(data.to, data.subject, data.template, data.context);
  }

  async sendWelcomeEmail(email: string, firstName: string) {
    const template = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Welcome to Our Platform!</h1>
        <p>Hello {{firstName}},</p>
        <p>Thank you for registering with us. We're excited to have you on board!</p>
        <p>Get started by exploring our features and services.</p>
        <p>Best regards,<br>The Team</p>
      </div>
    `;

    return this.emailService.sendEmail(
      email,
      'Welcome to Our Platform',
      template.replace('{{firstName}}', firstName),
    );
  }

  async sendOrderConfirmation(email: string, orderId: string, total: string) {
    const template = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #333;">Order Confirmation</h1>
        <p>Your order has been confirmed!</p>
        <p><strong>Order ID:</strong> {{orderId}}</p>
        <p><strong>Total:</strong> ${{total}}</p>
        <p>Thank you for your purchase!</p>
        <p>Best regards,<br>The Team</p>
      </div>
    `;

    return this.emailService.sendEmail(
      email,
      `Order Confirmation - ${orderId}`,
      template.replace('{{orderId}}', orderId).replace('{{total}}', total),
    );
  }
}

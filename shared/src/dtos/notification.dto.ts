import { IsString, IsEmail, IsObject, IsOptional } from 'class-validator';

export class SendEmailDto {
  @IsEmail()
  to: string;

  @IsString()
  subject: string;

  @IsString()
  template: string;

  @IsObject()
  @IsOptional()
  context?: Record<string, any>;
}

export class WelcomeEmailDto {
  @IsEmail()
  email: string;

  @IsString()
  firstName: string;
}

export class OrderConfirmationEmailDto {
  @IsEmail()
  email: string;

  @IsString()
  orderId: string;

  @IsString()
  orderTotal: string;
}

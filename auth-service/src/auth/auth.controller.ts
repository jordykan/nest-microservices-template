import { Controller, Post, Body, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body() registerDto: { email: string; password: string; role?: string },
  ) {
    return this.authService.register(registerDto);
  }

  @UseGuards(LocalAuthGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Request() req) {
    return this.authService.login(req.user);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() refreshDto: { refreshToken: string }) {
    return this.authService.refreshToken(refreshDto.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Body() body: { refreshToken: string }) {
    return this.authService.logout(body.refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('validate')
  @HttpCode(HttpStatus.OK)
  async validate(@Request() req) {
    return { valid: true, user: req.user };
  }

  // RabbitMQ Message Handlers
  @MessagePattern('auth.validate.token')
  async validateToken(@Payload() data: { token: string }) {
    try {
      const user = await this.authService.validateToken(data.token);
      return { valid: true, user };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }

  @MessagePattern('auth.register')
  async registerViaRabbitMQ(@Payload() data: { email: string; password: string; role?: string }) {
    return this.authService.register(data);
  }
}

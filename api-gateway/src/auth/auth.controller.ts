import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { SkipThrottle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  @Post('register')
  @SkipThrottle()
  async register(@Body() registerDto: any) {
    const authServiceUrl = this.configService.get('AUTH_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.post(`${authServiceUrl}/auth/register`, registerDto),
    );
    return response.data;
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @SkipThrottle()
  async login(@Body() loginDto: any) {
    const authServiceUrl = this.configService.get('AUTH_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.post(`${authServiceUrl}/auth/login`, loginDto),
    );
    return response.data;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() refreshDto: any) {
    const authServiceUrl = this.configService.get('AUTH_SERVICE_URL');
    const response = await firstValueFrom(
      this.httpService.post(`${authServiceUrl}/auth/refresh`, refreshDto),
    );
    return response.data;
  }
}

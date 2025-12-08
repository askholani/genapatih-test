import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  ValidationPipe,
  Ip,
  Headers,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { response } from 'src/helpers/response';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  @Post('register')
  async register(
    @Body(ValidationPipe) registerDto: RegisterDto,
    @Headers('user-agent') userAgent: string,
    @Ip() ipAddress: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const result = await this.authService.register(
        registerDto,
        userAgent,
        ipAddress,
      );

      const accessExp =
        this.configService.get<string>('ACCESS_TOKEN_EXPIRATION') || '15m';
      const refreshExp =
        this.configService.get<string>('REFRESH_TOKEN_EXPIRATION') || '7d';
      const accessTokenMaxAge = parseExpirationToMs(accessExp);
      const refreshTokenMaxAge = parseExpirationToMs(refreshExp);

      res.cookie('accessToken', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: accessTokenMaxAge,
      });

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: refreshTokenMaxAge,
      });

      response(res, 201, true, result.user, 'Registration successful');
    } catch (error) {
      response(res, 400, false, null, error.message);
    }
  }

  @Post('login')
  async login(
    @Body(ValidationPipe) loginDto: LoginDto,
    @Headers('user-agent') userAgent: string,
    @Ip() ipAddress: string,
    @Res() res: Response,
  ) {
    try {
      const result = await this.authService.login(
        loginDto,
        userAgent,
        ipAddress,
      );

      const accessExp =
        this.configService.get<string>('ACCESS_TOKEN_EXPIRATION') || '15m';
      const refreshExp =
        this.configService.get<string>('REFRESH_TOKEN_EXPIRATION') || '7d';
      const accessTokenMaxAge = parseExpirationToMs(accessExp);
      const refreshTokenMaxAge = parseExpirationToMs(refreshExp);

      res.cookie('accessToken', result.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: accessTokenMaxAge,
      });

      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: refreshTokenMaxAge,
      });

      response(res, 200, true, result.user, 'Login successful');
    } catch (error) {
      console.error('Error during login:', error);
      response(res, 400, false, null, error.message);
    }
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Request() req, @Res({ passthrough: true }) res: Response) {
    try {
      const refreshToken = req.cookies?.refreshToken;

      if (refreshToken) {
        await this.authService.logout(req.user.id, refreshToken);
      }

      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');

      response(res, 200, true, null, 'Logged out successfully');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }

  @Get('verify')
  async refreshTokens(
    @Request() req,
    @Res({ passthrough: true }) res: Response,
  ) {
    const accessToken = req.cookies?.accessToken;
    const refreshToken = req.cookies?.refreshToken;

    if (accessToken) {
      try {
        const payload = this.jwtService.verify(accessToken, {
          secret:
            this.configService.get<string>('ACCESS_TOKEN_JWT_SECRET') ||
            this.configService.get<string>('JWT_SECRET'),
        });

        const user = await this.prisma.user.findUnique({
          where: { id: payload.sub },
          select: {
            id: true,
            email: true,
            name: true,
            phone: true,
            address: true,
            isActive: true,
            birthDate: true,
            role: true,
          },
        });

        if (!user || !user.isActive) {
          throw new UnauthorizedException('Invalid access token');
        }

        return {
          data: user,
          status: 200,
          success: true,
          message: 'Access token valid',
        };
      } catch (error) {
        console.error('Access token validation failed:', error);
      }
    }

    if (!refreshToken) {
      throw new UnauthorizedException('Token expired');
    }

    const session = await this.prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true },
    });

    if (!session) {
      res.status(401);
      return {
        data: null,
        status: 401,
        success: false,
        message: 'Invalid refresh token',
      };
    }

    if (new Date() > session.expiresAt) {
      await this.prisma.session.delete({ where: { id: session.id } });
      throw new UnauthorizedException('Token expired');
    }

    const result = await this.authService.refreshTokens({ refreshToken });

    const accessExp =
      this.configService.get<string>('ACCESS_TOKEN_EXPIRATION') || '1h';
    const refreshExp =
      this.configService.get<string>('REFRESH_TOKEN_EXPIRATION') || '7d';
    const accessTokenMaxAge = parseExpirationToMs(accessExp);
    const refreshTokenMaxAge = parseExpirationToMs(refreshExp);

    res.cookie('accessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: accessTokenMaxAge,
    });

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: refreshTokenMaxAge,
    });

    response(res, 200, true, session.user, 'Access token valid');
  }
}

function parseExpirationToMs(exp: string) {
  if (!exp) return 0;
  const trimmed = exp.trim();
  const match = /^([0-9]+)\s*(s|m|h|d)?$/i.exec(trimmed);
  if (!match) return 0;
  const value = parseInt(match[1], 10);
  const unit = (match[2] || 's').toLowerCase();
  switch (unit) {
    case 's':
      return value * 1000;
    case 'm':
      return value * 60 * 1000;
    case 'h':
      return value * 60 * 60 * 1000;
    case 'd':
      return value * 24 * 60 * 60 * 1000;
    default:
      return value * 1000;
  }
}

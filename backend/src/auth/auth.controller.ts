import {
  Controller,
  Post,
  Get,
  Put,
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
import { RegisterDto, LoginDto, UpdateProfileDto } from './dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';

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
    const result = await this.authService.register(
      registerDto,
      userAgent,
      ipAddress,
    );

    // Set cookies using expiration from env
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

    return {
      user: result.user,
      message: 'Registration successful',
    };
  }

  @Post('login')
  async login(
    @Body(ValidationPipe) loginDto: LoginDto,
    @Headers('user-agent') userAgent: string,
    @Ip() ipAddress: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(loginDto, userAgent, ipAddress);

    // Set cookies using expiration from env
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

    return {
      data: result.user,
      status: 200,
      success: true,
      message: 'Login successful',
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  async logout(@Request() req, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      await this.authService.logout(req.user.id, refreshToken);
    }

    // Clear cookies
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    return { message: 'Logged out successfully' };
  }

  @Get('verify')
  async refreshTokens(
    @Request() req,
    @Res({ passthrough: true }) res: Response,
  ) {
    const accessToken = req.cookies?.accessToken;
    const refreshToken = req.cookies?.refreshToken;

    // If accessToken exists, validate it and return user info
    if (accessToken) {
      try {
        // Validate access token
        const payload = this.jwtService.verify(accessToken, {
          secret:
            this.configService.get<string>('ACCESS_TOKEN_JWT_SECRET') ||
            this.configService.get<string>('JWT_SECRET'),
        });

        // Get user details
        const user = await this.prisma.user.findUnique({
          where: { id: payload.sub },
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
            address: true,
            isActive: true,
          },
        });

        if (!user || !user.isActive) {
          throw new UnauthorizedException('Invalid access token');
        }

        return {
          id: user.id,
          email: user.email,
          profile: {
            fullName: user.fullName || null,
            phone: user.phone || null,
            address: user.address || null,
          },
        };
      } catch (error) {
        console.error('Access token validation failed:', error);
        // Access token is invalid/expired, proceed to refresh logic
      }
    }

    // If no refreshToken, return token expired
    if (!refreshToken) {
      throw new UnauthorizedException('Token expired');
    }

    // Validate refreshToken exists and not expired
    const session = await this.prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true },
    });

    if (!session) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Check if refresh token is expired
    if (new Date() > session.expiresAt) {
      await this.prisma.session.delete({ where: { id: session.id } });
      throw new UnauthorizedException('Token expired');
    }

    // Use refreshToken to generate new tokens
    const result = await this.authService.refreshTokens({ refreshToken });

    // Set new cookies using env-configured expirations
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

    return {
      id: session.user.id,
      email: session.user.email,
      profile: {
        fullName: session.user.fullName || null,
        phone: session.user.phone || null,
        address: session.user.address || null,
      },
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    return this.authService.getProfile(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@CurrentUser() user) {
    return { user };
  }

  @UseGuards(JwtAuthGuard)
  @Put('profile')
  async updateProfile(
    @Request() req,
    @Body(ValidationPipe) updateProfileDto: UpdateProfileDto,
  ) {
    return this.authService.updateProfile(req.user.id, updateProfileDto);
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

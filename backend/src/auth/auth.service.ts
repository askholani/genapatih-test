import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import {
  RegisterDto,
  LoginDto,
  UpdateProfileDto,
  RefreshTokenDto,
} from './dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(
    registerDto: RegisterDto,
    userAgent?: string,
    ipAddress?: string,
  ) {
    const { email, password, name, phone, address, birthDate } = registerDto;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        name: name || null,
        phone: phone || null,
        address: address || null,
        birthDate: birthDate || null,
      },
      select: {
        id: true,
        email: true,
        isActive: true,
        createdAt: true,
        name: true,
        phone: true,
        address: true,
        birthDate: true,
      },
    });

    const { accessToken, refreshToken } = await this.generateTokens(
      user.id,
      user.email,
    );

    await this.createSession(user.id, refreshToken, userAgent, ipAddress);

    return {
      user: {
        id: user.id,
        email: user.email,
        isActive: user.isActive,
        name: user.name || null,
        phone: user.phone || null,
        address: user.address || null,
        birthDate: user.birthDate || null,
        role: 'user',
      },
      accessToken,
      refreshToken,
    };
  }

  async login(loginDto: LoginDto, userAgent?: string, ipAddress?: string) {
    const { email, password } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        isActive: true,
        passwordHash: true,
        name: true,
        phone: true,
        address: true,
        birthDate: true,
        role: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is inactive');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { accessToken, refreshToken } = await this.generateTokens(
      user.id,
      user.email,
    );

    await this.createSession(user.id, refreshToken, userAgent, ipAddress);

    return {
      user: {
        id: user.id,
        email: user.email,
        isActive: user.isActive,
        name: user.name || null,
        phone: user.phone || null,
        address: user.address || null,
        birthDate: user.birthDate || null,
        role: user.role || null,
      },
      accessToken,
      refreshToken,
    };
  }

  async logout(userId: string, refreshToken: string) {
    await this.prisma.session.deleteMany({
      where: {
        userId,
        refreshToken,
      },
    });

    return { message: 'Logged out successfully' };
  }

  async refreshTokens(refreshTokenDto: RefreshTokenDto) {
    const { refreshToken } = refreshTokenDto;

    const session = await this.prisma.session.findUnique({
      where: { refreshToken },
      include: { user: true },
    });

    if (!session) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (new Date() > session.expiresAt) {
      await this.prisma.session.delete({ where: { id: session.id } });
      throw new UnauthorizedException('Refresh token expired');
    }

    const { accessToken, refreshToken: newRefreshToken } =
      await this.generateTokens(session.userId, session.user.email);

    await this.prisma.session.update({
      where: { id: session.id },
      data: {
        refreshToken: newRefreshToken,
        expiresAt: new Date(
          Date.now() +
            parseExpirationToMs(
              this.configService.get<string>('REFRESH_TOKEN_EXPIRATION') ||
                '7d',
            ),
        ),
      },
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        name: true,
        phone: true,
        address: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      profile: {
        name: user.name || null,
        phone: user.phone || null,
        address: user.address || null,
      },
    };
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(updateProfileDto.name !== undefined && {
          name: updateProfileDto.name,
        }),
        ...(updateProfileDto.phone !== undefined && {
          phone: updateProfileDto.phone,
        }),
        ...(updateProfileDto.address !== undefined && {
          address: updateProfileDto.address,
        }),
      },
      select: {
        name: true,
        phone: true,
        address: true,
      },
    });

    return {
      message: 'Profile updated successfully',
      profile: updated,
    };
  }

  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    const accessSecret =
      this.configService.get<string>('ACCESS_TOKEN_JWT_SECRET') ||
      this.configService.get<string>('JWT_SECRET');
    const refreshSecret =
      this.configService.get<string>('REFRESH_TOKEN_JWT_SECRET') ||
      this.configService.get<string>('JWT_REFRESH_SECRET');

    const accessExpiresIn =
      this.configService.get<string>('ACCESS_TOKEN_EXPIRATION') || '15m';
    const refreshExpiresIn =
      this.configService.get<string>('REFRESH_TOKEN_EXPIRATION') || '7d';

    const accessToken = this.jwtService.sign(payload, {
      secret: accessSecret,
      expiresIn: accessExpiresIn as any,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: refreshSecret,
      expiresIn: refreshExpiresIn as any,
    });

    return { accessToken, refreshToken };
  }

  private async createSession(
    userId: string,
    refreshToken: string,
    userAgent?: string,
    ipAddress?: string,
  ) {
    const refreshExpiresIn =
      this.configService.get<string>('REFRESH_TOKEN_EXPIRATION') || '7d';

    const expiresAt = new Date(
      Date.now() + parseExpirationToMs(refreshExpiresIn),
    );

    await this.prisma.session.create({
      data: {
        userId,
        refreshToken,
        userAgent,
        ipAddress,
        expiresAt,
      },
    });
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
